import { ExternalLink } from 'lucide-react'

// Every reference below was checked against its arXiv / NIST record on 18 Oct 2026.
// Claims stay within what each paper's abstract states. Our own accuracy numbers come only from Calibration.

type Ref = { id: string; authors: string; title: string; venue: string; url: string }

const REFS: Record<string, Ref> = {
  wider: { id: 'wider', authors: 'Yang, Luo, Loy, Tang', title: 'WIDER FACE: A Face Detection Benchmark', venue: 'CVPR 2016', url: 'https://arxiv.org/abs/1511.06523' },
  lrsurvey: { id: 'lrsurvey', authors: 'Li, Prieto, Mery, Flynn', title: 'Face Recognition in Low Quality Images: A Survey', venue: 'arXiv 2018', url: 'https://arxiv.org/abs/1805.11519' },
  scrfd: { id: 'scrfd', authors: 'Guo, Deng, Lattas, Zafeiriou', title: 'Sample and Computation Redistribution for Efficient Face Detection', venue: 'ICLR 2022', url: 'https://arxiv.org/abs/2105.04714' },
  arcface: { id: 'arcface', authors: 'Deng, Guo, Yang, Xue, Kotsia, Zafeiriou', title: 'ArcFace: Additive Angular Margin Loss for Deep Face Recognition', venue: 'CVPR 2019; extended in TPAMI', url: 'https://arxiv.org/abs/1801.07698' },
  facenet: { id: 'facenet', authors: 'Schroff, Kalenichenko, Philbin', title: 'FaceNet: A Unified Embedding for Face Recognition and Clustering', venue: 'CVPR 2015', url: 'https://arxiv.org/abs/1503.03832' },
  openset: { id: 'openset', authors: 'Günther, Cruz, Rudd, Boult', title: 'Toward Open-Set Face Recognition', venue: 'CVPR Workshops 2017', url: 'https://arxiv.org/abs/1705.01567' },
  selective: { id: 'selective', authors: 'Geifman, El-Yaniv', title: 'Selective Classification for Deep Neural Networks', venue: 'NeurIPS 2017', url: 'https://arxiv.org/abs/1705.08500' },
  nist: { id: 'nist', authors: 'Grother, Ngan, Hanaoka', title: 'Face Recognition Vendor Test Part 3: Demographic Effects', venue: 'NISTIR 8280, 2019', url: 'https://doi.org/10.6028/NIST.IR.8280' },
  attenface: { id: 'attenface', authors: 'Rao', title: 'AttenFace: A Real Time Attendance System using Face Recognition', venue: 'arXiv 2022', url: 'https://arxiv.org/abs/2211.07582' },
  visage: { id: 'visage', authors: 'Trivedi, Patel, Patel, Patel, Patel', title: 'Towards Robust Classroom Attendance: A Comprehensive Evaluation of Face Detection and Recognition Models', venue: 'arXiv 2026', url: 'https://arxiv.org/abs/2609.22750' },
}
const ORDER = Object.keys(REFS)
const n = (id: string) => ORDER.indexOf(id) + 1

function Cite({ ids }: { ids: string[] }) {
  return (
    <sup className="ml-0.5 text-[0.7em] font-medium">
      [{ids.map((id, i) => (
        <span key={id}>{i > 0 && ', '}<a href={`#ref-${id}`} className="text-primary underline-offset-2 hover:underline">{n(id)}</a></span>
      ))}]
    </sup>
  )
}

const STAGES = [
  {
    title: 'Capture: three column photos, not one wide shot',
    body: (
      <>
        Face detectors are weakest on small faces; WIDER FACE was built because scale, pose and occlusion leave a gap between benchmark and real-world performance.<Cite ids={['wider']} />{' '}
        Recognition also degrades as faces shrink and blur, the central problem of low-resolution face recognition.<Cite ids={['lrsurvey']} />{' '}
        Photographing the class in left, centre and right columns keeps back-row faces large enough to work with.
      </>
    ),
  },
  {
    title: 'Detect: SCRFD',
    body: (
      <>
        SCRFD redistributes training samples and computation toward the stages that matter for small faces. Its authors report it beating TinaFace by 3.86% AP on the WIDER FACE hard set while running over 3× faster.<Cite ids={['scrfd']} />{' '}
        We set its confidence low on purpose: a missed face silently becomes an absentee, while a false detection costs one tap in review.
      </>
    ),
  },
  {
    title: 'Recognize: ArcFace embeddings',
    body: (
      <>
        Each face becomes a vector where distance means dissimilarity, the idea FaceNet made standard.<Cite ids={['facenet']} />{' '}
        ArcFace trains that space with an additive angular margin, which its authors show sharpens the separation between identities.<Cite ids={['arcface']} />{' '}
        Every student is enrolled from several photos, and a face is compared against the closest one, so a turned head can match a turned-head enrolment photo.
      </>
    ),
  },
  {
    title: 'Decide: auto-mark only when the answer is clear',
    body: (
      <>
        A classroom photo is an open-set problem: visitors and new faces appear that were never enrolled. Günther et al. show that simply thresholding similarity scores is a weak answer to this.<Cite ids={['openset']} />{' '}
        So a match is auto-marked only when it is close and clearly ahead of the runner-up; everything else is held back. This is selective classification, trading coverage for a bounded error rate.<Cite ids={['selective']} />
      </>
    ),
  },
  {
    title: 'Review: the teacher resolves what the model would not',
    body: (
      <>
        Held-back faces go to a one-tap review queue with the two likeliest names beside their enrolment photos. A reviewed face costs a few seconds; a wrong automatic match corrupts the record without anyone noticing, so the system asks rather than guesses.
      </>
    ),
  },
]

export default function Research() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-10 md:py-12">
      <h1 className="text-3xl font-semibold md:text-[2.6rem] md:leading-[1.05] [font-stretch:88%]">How ClassIris recognizes a class</h1>
      <p className="mt-4 max-w-prose text-lg text-muted-foreground">
        Each step of the pipeline follows published research. The accuracy figures we quote are our own, measured on our volunteers in Calibration, never borrowed from a paper's benchmark.
      </p>

      <ol className="pipeline relative mt-12 grid gap-10 pl-10">
        {STAGES.map((s, i) => (
          <li key={s.title} className="reveal relative">
            <span aria-hidden="true" className="absolute -left-10 top-0 z-10 grid size-7 place-items-center rounded-full border-2 border-primary bg-background text-xs font-semibold text-primary tabular">{i + 1}</span>
            <h2 className="text-lg font-semibold leading-7">{s.title}</h2>
            <p className="mt-2 leading-7 text-muted-foreground">{s.body}</p>
          </li>
        ))}
      </ol>

      <section aria-labelledby="limits-h" className="reveal mt-16 rounded-2xl border bg-card p-6 md:p-8">
        <h2 id="limits-h" className="text-lg font-semibold">What the research also warns about</h2>
        <ul className="mt-4 grid gap-3 leading-7 text-muted-foreground">
          <li>
            Accuracy is not equal across people. NIST's evaluation found demographic differentials across algorithms, including false positives 2 to 5 times higher in women than men, and noted the effects persist even in high-quality images.<Cite ids={['nist']} /> This is a further reason uncertain matches go to a person.
          </li>
          <li>A photo shows who was present at that moment, not for the whole lecture.</li>
          <li>There is no liveness check; a printed photo could fool it. That is out of scope for this prototype.</li>
          <li>Tested with 20 consenting volunteers. It is designed for a full class but has not been measured at that size.</li>
        </ul>
      </section>

      <section aria-labelledby="related-h" className="reveal mt-16">
        <h2 id="related-h" className="text-lg font-semibold">Related systems</h2>
        <p className="mt-2 leading-7 text-muted-foreground">
          AttenFace marks attendance from periodic classroom camera snapshots without teacher involvement.<Cite ids={['attenface']} />{' '}
          A 2026 study introduced the Visage Face dataset of 16,234 classroom face samples, built because standard datasets miss classroom lighting, angles and occlusion.<Cite ids={['visage']} />{' '}
          ClassIris differs by keeping the teacher in the loop and running entirely in the browser, so photos never need to leave the classroom device.
        </p>
      </section>

      <section aria-labelledby="refs-h" className="mt-16 border-t pt-8">
        <h2 id="refs-h" className="text-lg font-semibold">References</h2>
        <ol className="mt-4 grid gap-3 text-sm">
          {ORDER.map(id => {
            const r = REFS[id]
            return (
              <li key={id} id={`ref-${id}`} className="grid grid-cols-[2rem_1fr] scroll-mt-24 target:rounded-lg target:bg-accent">
                <span className="text-muted-foreground tabular">[{n(id)}]</span>
                <span>
                  {r.authors}. 
                  <a href={r.url} target="_blank" rel="noreferrer" className="font-medium underline-offset-2 hover:underline">
                    {r.title}<ExternalLink className="ml-1 inline size-3 align-baseline opacity-60" aria-label="(opens in new tab)" />
                  </a>
                  <span className="text-muted-foreground">. {r.venue}.</span>
                </span>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
