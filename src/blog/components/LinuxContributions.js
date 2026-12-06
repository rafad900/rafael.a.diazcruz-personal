import React from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GitCommitHorizontal,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const COMMIT = {
  hash: 'a784e99201af43d07fcd5cebd4ac00c1c7865443',
  title: 'USB: gadget: Fix UAF in gadgetfs_fill_super()',
  authoredAt: 'September 5, 2026',
  committedAt: 'November 20, 2026',
  file: 'drivers/usb/gadget/legacy/inode.c',
  url: 'https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/commit/?id=a784e99201af43d07fcd5cebd4ac00c1c7865443',
  mirror: 'https://github.com/torvalds/linux/commit/a784e99201af43d07fcd5cebd4ac00c1c7865443',
};

const STEPS = [
  {
    title: 'Mount setup fails',
    detail: 'gadgetfs_fill_super() enters its error path after gadgetfs_create_file() fails.',
    pointer: 'the_device → allocated device',
    code: 'if (rc) {\n    ...\n}',
  },
  {
    title: 'Clear the global reference',
    detail: 'The fix clears the global pointer before the device reference is released.',
    pointer: 'the_device → NULL',
    code: 'if (rc) {\n    the_device = NULL;\n    ...\n}',
  },
  {
    title: 'Release the device',
    detail: 'put_dev() drops the reference count. The device may now be freed.',
    pointer: 'the_device → NULL',
    code: 'the_device = NULL;\nput_dev(dev);\n\ngoto Enomem;',
  },
  {
    title: 'VFS cleanup is safe',
    detail: 'The later gadgetfs_kill_sb() cleanup observes NULL and skips the stale release.',
    pointer: 'the_device → NULL; no stale free',
    code: 'if (the_device)\n    put_dev(the_device);\n\n// skipped safely',
  },
];

export default function LinuxContributions() {
  const [step, setStep] = React.useState(0);
  const [copied, setCopied] = React.useState(false);
  const active = STEPS.find((_, index) => index === step) || STEPS[0];

  const copyHash = async () => {
    await navigator.clipboard.writeText(COMMIT.hash);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-10">
      <header className="border-b border-line pb-8">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase text-teal">
          <GitCommitHorizontal size={15} aria-hidden="true" /> Upstream contribution / Linux kernel
        </p>
        <h1 className="mt-3 max-w-4xl text-4xl font-bold text-ink sm:text-5xl">{COMMIT.title}</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
          A one-line ownership fix in gadgetfs that prevents a use-after-free during failed mount cleanup.
          Authored by Rafael Alejandro Diaz Cruz and accepted upstream into the Linux kernel.
        </p>
        <div className="mt-6 flex flex-wrap gap-2 text-xs">
          <span className="border border-line px-3 py-2 text-muted">Authored {COMMIT.authoredAt}</span>
          <span className="border border-line px-3 py-2 text-muted">Merged {COMMIT.committedAt}</span>
          <span className="border border-teal/40 bg-teal/5 px-3 py-2 font-bold text-teal">
            +1 line · 1 file
          </span>
        </div>
      </header>

      <section aria-labelledby="uaf-walkthrough-title" className="border border-line bg-panel">
        <div className="flex flex-col justify-between gap-4 border-b border-line p-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase text-teal">Interactive walkthrough</p>
            <h2 id="uaf-walkthrough-title" className="mt-1 text-2xl font-bold text-ink">
              Why clearing the pointer matters
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStep((current) => Math.max(0, current - 1))}
              disabled={step === 0}
              aria-label="Previous step"
              className="border border-line p-2 text-ink disabled:opacity-30"
            >
              <ChevronLeft size={17} aria-hidden="true" />
            </button>
            <span className="min-w-20 text-center font-mono text-xs text-muted">
              {step + 1} / {STEPS.length}
            </span>
            <button
              type="button"
              onClick={() => setStep((current) => Math.min(STEPS.length - 1, current + 1))}
              disabled={step === STEPS.length - 1}
              aria-label="Next step"
              className="border border-line p-2 text-ink disabled:opacity-30"
            >
              <ChevronRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="grid gap-8 p-6 lg:grid-cols-2 lg:p-8">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center border border-teal bg-teal/10 font-mono text-sm text-teal">
                0{step + 1}
              </span>
              <h3 className="text-xl font-bold text-ink">{active.title}</h3>
            </div>
            <p className="mt-4 max-w-xl text-sm leading-7 text-muted">{active.detail}</p>
            <div className="mt-6 border-l-2 border-teal bg-paper p-4">
              <p className="text-xs font-bold uppercase text-muted">Pointer state</p>
              <p className="mt-2 font-mono text-sm text-teal">{active.pointer}</p>
            </div>
            <div className="mt-6 flex gap-1">
              {STEPS.map((item, index) => (
                <button
                  key={item.title}
                  type="button"
                  aria-label={`Go to step ${index + 1}: ${item.title}`}
                  onClick={() => setStep(index)}
                  className={`h-2 flex-1 ${index <= step ? 'bg-teal' : 'bg-line'}`}
                />
              ))}
            </div>
          </div>
          <div className="overflow-hidden border border-line bg-paper">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <span className="font-mono text-xs text-muted">inode.c</span>
              <ShieldCheck size={16} className="text-teal" aria-hidden="true" />
            </div>
            <pre className="min-h-48 overflow-x-auto p-5 text-sm leading-7 text-ink">
              <code>{active.code}</code>
            </pre>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="border border-line bg-panel p-6">
          <h2 className="text-xl font-bold text-ink">Impact</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">
            When gadgetfs setup fails, releasing the device can free it while the global `the_device` pointer
            still contains its address. VFS then invokes gadgetfs_kill_sb() after mount failure. Clearing the
            pointer immediately after setup failure makes that later cleanup path safe.
          </p>
          <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-[8rem_1fr]">
            <dt className="text-xs font-bold uppercase text-muted">Author</dt>
            <dd className="text-ink">Rafael Alejandro Diaz Cruz</dd>
            <dt className="text-xs font-bold uppercase text-muted">Review</dt>
            <dd className="text-ink">Alan Stern</dd>
            <dt className="text-xs font-bold uppercase text-muted">Committer</dt>
            <dd className="text-ink">Greg Kroah-Hartman</dd>
            <dt className="text-xs font-bold uppercase text-muted">File</dt>
            <dd className="break-all font-mono text-xs text-ink">{COMMIT.file}</dd>
            <dt className="text-xs font-bold uppercase text-muted">Commit</dt>
            <dd className="break-all font-mono text-xs text-teal">{COMMIT.hash}</dd>
          </dl>
        </div>
        <div className="border border-line bg-paper p-6">
          <p className="text-xs font-bold uppercase text-muted">Continue exploring</p>
          <Link
            to="/linux"
            className="mt-4 flex items-center justify-between gap-4 text-lg font-bold text-ink hover:text-teal"
          >
            Linux Digital Twin <ArrowRight size={19} aria-hidden="true" />
          </Link>
          <p className="mt-2 text-sm leading-6 text-muted">
            See the pointer failure in the context of scheduling, memory, and syscall activity.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={copyHash}
          className="inline-flex items-center gap-2 border border-line px-4 py-2 text-sm font-bold text-ink hover:border-teal"
        >
          {copied ? (
            <Check size={15} aria-hidden="true" />
          ) : (
            <GitCommitHorizontal size={15} aria-hidden="true" />
          )}
          {copied ? 'Copied' : 'Copy commit'}
        </button>
        <a
          href={COMMIT.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 bg-teal px-4 py-2 text-sm font-bold text-paper"
        >
          Kernel.org <ExternalLink size={15} aria-hidden="true" />
        </a>
        <a
          href={COMMIT.mirror}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-3 py-2 text-sm font-bold text-teal hover:text-ink"
        >
          GitHub mirror <ExternalLink size={15} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
