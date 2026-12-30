'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import { BookOpen, CalendarDays, ChartColumn, ChevronDown, CodeXml, GraduationCap, Home, LogOut, Map, Menu, Moon, PlayCircle, Sun, UserRound, X } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { getProblemsByTrack } from '@/data/problems';
import { EditProfileModal } from '../common/EditProfileModal';

export function Navbar() {
  const path = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [edit, setEdit] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const {user, isStudentAuthenticated, isAdminAuthenticated, logoutStudent, activePortal, chooseTrack, theme, toggleTheme, problemProgress} = useUserStore();
  const academic = activePortal === 'lpu';
  const problems = getProblemsByTrack(activePortal);
  const done = problems.filter(p=>problemProgress[p.id]?.status === 'SOLVED').length;
  const sections = [
    {name:'Home', url:'/', Icon:Home},
    {name:'Roadmap', url:'/roadmap', Icon:Map},
    {name:'Plans', url:'/roadmap/plans', Icon:CalendarDays},
    {name:'Problems', url:'/problems', Icon:CodeXml},
    ...(academic ? [{name:'Syllabus', url:'/syllabus', Icon:BookOpen}] : []),
    {name:'Visualize', url:'https://algonerve.vercel.app/', Icon:PlayCircle},
    {name:'Progress', url:'/dashboard', Icon:ChartColumn},
  ];

  useEffect(() => {
    const system = matchMedia('(prefers-color-scheme: dark)');
    function sync() {
      const dark = theme==='dark' || (theme==='system' && system.matches);
      const root=document.documentElement;
      root.classList.toggle('dark',dark);
      root.classList.toggle('light',!dark);
      root.style.colorScheme = dark ? 'dark' : 'light';
    }
    sync();
    system.addEventListener('change',sync);
    return () => system.removeEventListener('change',sync);
  }, [theme]);
  useEffect(() => {
    if (!menu) return;
    const size = matchMedia('(min-width: 1101px)');
    const close = () => setMenu(false);
    const outside = (event:Event) => {
      if (!header.current?.contains(event.target as Node)) close();
    };
    function key(event:KeyboardEvent) {
      if (event.key === 'Escape') { close(); trigger.current?.focus(); }
    }
    header.current?.querySelector<HTMLAnchorElement>('.cn-nav a')?.focus({preventScroll:true});
    document.addEventListener('keydown',key);
    document.addEventListener('pointerdown',outside);
    document.addEventListener('focusin',outside);
    size.addEventListener('change',close);
    return () => {
      document.removeEventListener('keydown',key);
      document.removeEventListener('pointerdown',outside);
      document.removeEventListener('focusin',outside);
      size.removeEventListener('change',close);
    };
  },[menu]);

  function changeTrack(track:'global'|'lpu') {
    setMenu(false);
    chooseTrack(track);
    router.push(track === 'lpu' ? '/lpu' : '/roadmap/patterns');
  }
  return <>
    <header ref={header} className="cn-header">
      <div className="cn-bar cn-wrap">
        <Link href="/" className="cn-brand" onClick={()=>setMenu(false)} aria-label="CodeNerve home">
          <Image src="/favicon.svg?v=3" alt="" width={34} height={34} unoptimized />
          <span>Code<mark>Nerve</mark></span><small>By Vaibhav Kushwaha</small>
        </Link>
        <nav className={'cn-nav'+(menu?' cn-open':'')} id="main-nav" aria-label="Main">
          {sections.map(({name,url,Icon})=>{
            const active=path===url || (url!=='/' && path!=='/roadmap/plans' && path.startsWith(url+'/')) || (academic && name==='Home' && ['/lpu','/university'].includes(path));
            const label=<><Icon size={17}/>{name}</>;
            return url.startsWith('https:') ? <a key={url} href={url} target="_blank" rel="noopener noreferrer" onClick={()=>setMenu(false)}>{label}</a> :
              <Link key={url} href={url} aria-current={active?'page':undefined} onClick={()=>setMenu(false)}>{label}</Link>;
          })}
          <Link href="/dashboard" className="cn-mobile" onClick={()=>setMenu(false)}>{done} / {problems.length} solved</Link>
          <button className="cn-mobile" onClick={()=>changeTrack(academic?'global':'lpu')}><GraduationCap size={17}/>Switch to {academic?'Global DSA':'LPU courses'}</button>
          <button className="cn-mobile" onClick={()=>useUserStore.getState().setTheme('system')}>Use device theme{theme==='system'?' ✓':''}</button>
          {isStudentAuthenticated && <button className="cn-mobile" onClick={()=>{logoutStudent();setMenu(false);router.push('/')}}><LogOut size={17}/>Sign out</button>}
        </nav>
        <div className="cn-tools">
          <label className="cn-track"><GraduationCap size={17}/><span>{academic?'LPU':'Global DSA'}</span><ChevronDown size={14}/>
            <select aria-label="Study track" value={activePortal} onChange={e=>changeTrack(e.target.value as 'global'|'lpu')}>
              <option value="global">Global DSA</option><option value="lpu">LPU courses</option>
            </select>
          </label>
          <button type="button" className="cn-tool projects-trigger" popoverTarget="projects-list" onClick={()=>setMenu(false)} title="Projects" aria-label="Projects">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M1 1h7v7H1zM10 1h7v7h-7zM1 10h7v7H1zM10 10h7v7h-7z"/></svg>
            <span>Projects</span>
          </button>
          <div id="projects-list" popover="auto" role="navigation" aria-label="All projects" lang="en" dir="ltr">
            <strong>Projects</strong>
            <a href="https://algohub-auggie.vercel.app/"><span>AlgoHub<small>Explore the collection</small></span><b aria-hidden="true">→</b></a>
            <a href="https://dsalgolab.vercel.app/"><span>DSAlgo Lab<small>Learn data structures</small></span><b aria-hidden="true">→</b></a>
            <div aria-current="true"><span>CodeNerve<small>Practice coding problems</small></span><b>Current</b></div>
            <a href="https://algonerve.vercel.app/"><span>AlgoNerve<small>Visualize algorithms</small></span><b aria-hidden="true">→</b></a>
          </div>
          <button type="button" className="cn-tool" aria-label="Toggle theme" title="Toggle theme" onClick={toggleTheme}>
            <Sun size={18} className="hidden dark:block"/><Moon size={18} className="dark:hidden"/>
          </button>
          {isAdminAuthenticated ? <Link className="cn-signin" href="/admin" onClick={()=>setMenu(false)}>Admin</Link> : isStudentAuthenticated ? <>
            <button className="cn-tool" aria-label={user.id.startsWith('sb:')?'Account':'Edit profile'} title={user.name} onClick={()=>{if(user.id.startsWith('sb:')) router.push('/login'); else setEdit(true);setMenu(false)}}><UserRound size={18}/></button>
            <button className="cn-tool cn-logout" aria-label="Sign out" title="Sign out" onClick={()=>{logoutStudent();router.push('/')}}><LogOut size={17}/></button>
          </> : <Link className="cn-signin" href="/login" onClick={()=>setMenu(false)}>Sign in</Link>}
          <button className="cn-tool cn-mobile" ref={trigger} aria-label={menu?'Close menu':'Open menu'} aria-controls="main-nav" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X size={19}/>:<Menu size={19}/>}</button>
        </div>
      </div>
    </header>
    {edit && <EditProfileModal isOpen onClose={()=>setEdit(false)} mode="student-self"/>}
  </>;
}
