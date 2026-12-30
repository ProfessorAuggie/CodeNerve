import type { Metadata, Viewport } from 'next';
import '../index.css';
import '../components/layout/shell.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AuthPromptModal } from '@/components/auth/AuthPromptModal';
import { InstitutionProgress } from '@/components/auth/InstitutionProgress';
import { LearnerSession } from '@/components/auth/LearnerSession';
import { SessionInitializer } from '@/components/auth/SessionInitializer';

const title = 'CodeNerve | Data structures and algorithms practice';
const description = 'Practice coding problems by topic, follow the DSA or LPU roadmap, and track your progress with CodeNerve.';
export const metadata: Metadata = {
  metadataBase:new URL('https://codenerve.vercel.app'),
  title, description,
  authors: [{name:'Vaibhav Kushwaha'}],
  icons: {
    icon: [{url:'/favicon.ico',sizes:'16x16 32x32 48x48'},{url:'/favicon.svg?v=3',type:'image/svg+xml'}],
    apple:'/icon.png',
  },
  openGraph: {title,description,siteName:'CodeNerve',images:[{url:'/share.png',width:1200,height:630,alt:'Binary search on a sorted array in CodeNerve'}]},
  twitter:{card:'summary_large_image',title,description,images:['/share.png']},
};
export const viewport:Viewport={themeColor:[{media:'(prefers-color-scheme:light)',color:'#f4f6fe'},{media:'(prefers-color-scheme:dark)',color:'#0b1023'}]};

const initialTheme = `(function(){
  var theme='system';
  try {theme=JSON.parse(localStorage.getItem('codenerve_user_storage_v2') || '{}').state.theme} catch {}
  var dark=theme==='dark'||(theme!=='light' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.className=dark?'dark':'light';
})()`;

export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{__html:initialTheme}}/></head>
    <body className="font-sans antialiased">
      <a className="cn-skip" href="#cn-main">Skip to content</a>
      <SessionInitializer />
      <Navbar />
      <LearnerSession />
      <InstitutionProgress />
      <main id="cn-main">{children}</main>
      <AuthPromptModal />
      <Footer />
    </body>
  </html>
}
