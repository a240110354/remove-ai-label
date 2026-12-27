'use client';
import { useEffect, useRef, useState } from 'react';
import { ToolFrame, Dropzone } from '../Layout';
import { inspect } from '../../lib/clean';
import type { UiStrings } from '../../lib/ui-strings';

type Block = { type: string; start: number; end: number };
type Result = { url: string; name: string; left: number; taken: { type: string; bytes: number }[] };
type Sample = { file: string; image?: string; caption: string };

async function bounded<T>(task: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), 8000);
  });
  try { return await Promise.race([task, timeout]); }
  finally { clearTimeout(timer); }
}

const LIMIT = 100 * 1024 * 1024;

function size(n: number): string {
  return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : n >= 1024 ? Math.round(n / 1024) + ' KB' : n + ' B';
}
const frame = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const cleanName = (name: string) => (/\.[a-z0-9]{2,5}$/i.test(name) ? name.replace(/(\.[a-z0-9]{2,5})$/i, '-clean$1') : name + '-clean');

/**
 * The bench: one local job, three visible moves — read, strip & re-check, download.
 * The file never leaves the tab; the checklist names every block before anything is removed.
 */
export default function Cleaner({ video = false, t, sample }: { video?: boolean; t: UiStrings; sample?: Sample }) {
  const [file, setFile] = useState<File | null>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [kept, setKept] = useState<boolean[]>([]);
  const [stage, setStage] = useState<0 | 1 | 2>(0); // idle · working · result
  const [step, setStep] = useState(0);
  const [percent, setPercent] = useState(0);
  const [error, setError] = useState('');
  const [over, setOver] = useState(false);
  const [clean, setClean] = useState<Result | null>(null);
  const [saved, setSaved] = useState(false);
  const picker = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!clean) return;
    const url = clean.url;
    return () => URL.revokeObjectURL(url);
  }, [clean]);

  const [reading, setReading] = useState(false);
  const selection = useRef(0);
  const busy = reading || stage === 1;

  async function pick(f?: File) {
    if (stage === 1 || (!f && !sample)) return;
    const current = ++selection.current;
    setReading(true); setError(''); setClean(null); setSaved(false);
    setFile(null); setBlocks([]); setKept([]); setStage(0); setStep(0); setPercent(0);
    try {
      if (!f && sample) {
        const res = await fetch(sample.file, { signal: AbortSignal.timeout(8000) });
        if (!res.ok) throw new Error('sample');
        const blob = await res.blob();
        f = new File([blob], sample.file.split('/').pop() || 'sample', { type: blob.type });
      }
      if (!f || current !== selection.current) return;
      if (f.size > LIMIT) { setError(t.tooBig); return; }
      if (video && !/\.(mp4|mov)$/i.test(f.name) && !f.type.startsWith('video/')) { setError(t.badTypeVideo); return; }
      const buffer = await bounded(f.arrayBuffer());
      if (current !== selection.current) return;
      const parsed = inspect(buffer, video);
      setBlocks(parsed.blocks);
      setKept(parsed.blocks.map(() => true));
      setFile(f);
    } catch {
      if (current === selection.current) setError(t.badFile);
    } finally {
      if (current === selection.current) setReading(false);
    }
  }

  async function run() {
    if (busy) return;
    if (!file) { setError(error || (video ? t.notReadyMovie : t.notReadyPhoto)); return; }
    setError(''); setClean(null); setSaved(false);
    setStage(1); setStep(1); setPercent(5);
    const pulse = setInterval(() => setPercent((p) => Math.min(p + (p < 30 ? 8 : p < 66 ? 6 : 9), 96)), 90);
    try {
      const buffer = await bounded(file.arrayBuffer());
      const parsed = inspect(buffer, video);
      await frame(420); setStep(2); setPercent(36);
      const chosen = parsed.blocks.filter((_, i) => kept[i]);
      await frame(480); setPercent(68); setStep(3);
      const stripped = chosen.length ? parsed.strip((b) => chosen.includes(b)) : buffer;
      const rechecked = inspect(stripped, video);
      if (!stripped.byteLength || rechecked.blocks.length !== parsed.blocks.length - chosen.length) throw new Error('verification');
      await frame(420); setPercent(100);
      clearInterval(pulse);
      setClean({
        url: URL.createObjectURL(new Blob([stripped], { type: file.type || (video ? 'video/mp4' : 'image/jpeg') })),
        name: cleanName(file.name),
        left: rechecked.blocks.length,
        taken: chosen.map((b) => ({ type: b.type, bytes: b.end - b.start })),
      });
      setStage(2);
    } catch {
      clearInterval(pulse);
      setStage(0); setStep(0); setPercent(0); setError(t.badFile);
    }
  }

  const state = busy ? 'working' : error ? 'error' : clean ? 'success' : 'idle';
  const verb = file ? t.stripVerb : video ? t.notReadyMovie : t.notReadyPhoto;

  const answer = (
    <div className="answer" data-tool-output="file" data-state={state} role={stage === 2 ? 'status' : undefined}>
      {reading ? <p role="status">{t.step1}</p> : error ? <p className="tool-error" role="alert">{error}</p> : null}
      {stage === 2 && clean ? (
        <div className="verdict">
          <div className="zero">
            <span className="zero-n">{clean.left}</span>
            <span className="zero-t">{t.zeroLeft}</span>
          </div>
          {clean.taken.length ? (
            <ul className="taken">
              {clean.taken.map((b, i) => <li key={i}><strong>{b.type}</strong> {size(b.bytes)}</li>)}
            </ul>
          ) : <p className="quiet">{t.nothingTaken}</p>}
          <span className="ss-stamp">{t.stampLabel}</span>
          <a className="ss-primary save" href={clean.url} download={clean.name} onClick={() => setSaved(true)}>{t.saveClean}</a>
          {saved && <p className="after"><a href="/contact/">{t.feedback}</a></p>}
          <button type="button" className="ss-secondary" onClick={() => { setFile(null); setClean(null); setBlocks([]); setStage(0); setSaved(false); }}>{t.again}</button>
        </div>
      ) : file ? (
        <div className="checklist">
          <p className="receipt"><strong>{file.name}</strong> · {size(file.size)} · {t.receiptReady}</p>
          <h3 className="list-title">{t.carrying}</h3>
          {blocks.length ? (
            <>
              <ul className="tags">
                {blocks.map((b, i) => (
                  <li key={i} className={kept[i] ? 'tag' : 'tag kept'}>
                    <label>
                      <input type="checkbox" disabled={busy} checked={kept[i]} onChange={() => setKept((k) => k.map((v, j) => (j === i ? !v : v)))} />
                      <span className="tag-name">{b.type}</span>
                      <span className="tag-size">{size(b.end - b.start)}</span>
                      <span className="tag-fate">{kept[i] ? t.removed : t.kept}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <p className="hint">{t.removeNote}</p>
            </>
          ) : <p className="hint">{t.noneFound}</p>}
          {stage === 1 ? (
            <div className="progress-wrap" role="progressbar" aria-label={t.workingLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)}>
              <div className="ss-bar"><span style={{ width: percent + '%' }} /></div>
              <ol className="steps">
                {[t.step1, t.step2, t.step3].map((label, i) => <li key={i} className={step > i + 1 ? 'done' : step === i + 1 ? 'now' : ''}>{label}</li>)}
              </ol>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="bench" data-capability="strip-photo-metadata" data-operation="file-transform" data-state={state}>
      <ToolFrame
        id="tool"
        label={video ? t.dropMovie : t.dropPhoto}
        state={state}
        error={error ? (error === t.tooBig ? 'too_large' : 'unsupported_format') : undefined}
        input={
          <div className="bench-input">
            <div
              className="drop-wrap"
              onDragOver={(e) => { e.preventDefault(); setOver(true); }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); if (e.dataTransfer.files.length) pick(e.dataTransfer.files[0]); }}
            >
            <Dropzone
              over={over}
              file={<input
                ref={picker}
                type="file"
                accept={video ? 'video/mp4,video/quicktime,.mp4,.mov' : 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp'}
                data-tool-input="file"
                disabled={stage === 1}
                onChange={(e) => { const next = e.target.files?.[0]; if (next) pick(next); e.target.value = ''; }}
              />}
              choose={file ? t.replace : video ? t.pickMovie : t.pickPhoto}
            >
              <p className="drop-title">{file ? <><strong>{file.name}</strong> · {size(file.size)}</> : video ? t.dropMovie : t.dropPhoto}</p>
            </Dropzone>
            </div>
            <p className="hint">{video ? t.movieHint : t.photoHint}</p>
            <button
              type="button"
              className="ss-primary run"
              data-jtbd-action="strip-photo-metadata"
              disabled={busy}
              aria-busy={busy || undefined}
              onClick={run}
            >
              {verb}
            </button>
          </div>
        }
        result={reading || file || error ? answer : null}
      >
        <div className="bench-events" data-shipsite-events-ignore style={{ display: 'none' }} />
      </ToolFrame>
      {sample ? (
        <figure id="sample" className="sample-strip" data-shipsite-sample>
          {sample.image ? <img src={sample.image} alt={t.sampleAlt} width={280} height={175} /> : null}
          <figcaption>{sample.caption}</figcaption>
          <button type="button" className="ss-secondary" onClick={() => pick()} disabled={busy}>{t.sampleLabel}</button>
        </figure>
      ) : null}
    </div>
  );
}
