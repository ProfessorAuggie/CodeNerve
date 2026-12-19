import Link from 'next/link';

export function Footer() {
  return <footer className="cn-footer cn-wrap">
    <span>CodeNerve · A project by <strong>Vaibhav Kushwaha</strong></span>
    <nav aria-label="More resources">
      <Link href="/lpu">LPU portal</Link>
      <Link href="/syllabus">Syllabus</Link>
      <Link href="/admin">Faculty</Link>
      <a href="https://algohub-auggie.vercel.app/">AlgoHub</a>
      <a href="https://dsalgolab.vercel.app/">DSAlgo Lab</a>
      <a href="https://algonerve.vercel.app/">AlgoNerve</a>
    </nav>
  </footer>
}
