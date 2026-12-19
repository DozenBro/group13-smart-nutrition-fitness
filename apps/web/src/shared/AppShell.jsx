import React, { useEffect, useRef, useState } from 'react';
import {
  Activity, ChartNoAxesCombined, CircleUserRound, CookingPot, Dumbbell, LayoutDashboard,
  LogOut, PanelLeftClose, PanelLeftOpen, ShieldCheck, UsersRound, Utensils, X,
} from 'lucide-react';

const memberLinks = [
  ['today', 'Today', LayoutDashboard],
  ['workouts', 'Workouts', Dumbbell],
  ['meals', 'Meals', CookingPot],
  ['measurements', 'Progress', ChartNoAxesCombined],
];
const adminLinks = [
  ['accounts', 'User accounts', UsersRound],
  ['exercises', 'Exercise catalog', Dumbbell],
  ['manageFoods', 'Food catalog', Utensils],
];

export function Brand() {
  return (
    <div className="brand" aria-label="Smart Nutrition and Fitness">
      <span className="brand-mark"><Activity size={23} strokeWidth={2.5} /></span>
      <span className="nav-copy">Smart Nutrition</span>
    </div>
  );
}

export default function AppShell({ user, page, navigate, logout, loggingOut, children }) {
  const [compact, setCompact] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const menu = useRef(null);
  const content = useRef(null);
  const admin = user.role === 'admin' && adminLinks.some(([key]) => page === key);
  const links = admin ? adminLinks : memberLinks;
  const collapse = compact ? 'Expand sidebar' : 'Collapse sidebar';
  const CollapseIcon = compact ? PanelLeftOpen : PanelLeftClose;

  useEffect(() => {
    window.scrollTo(0, 0);
    content.current.focus({ preventScroll: true });
    const title = [...links, ['foods', 'Food catalog'], ['profile', 'Health profile']].find(([key]) => page === key)?.[1];
    document.title = (title || 'Home') + ' · Smart Nutrition & Fitness';
    return () => { document.title = 'Smart Nutrition & Fitness · Group 13'; };
  }, [page, links]);

  useEffect(() => {
    if (showMenu) menu.current.showModal();
  }, [showMenu]);

  function select(key) {
    menu.current?.close();
    navigate(key);
  }

  function link(key, label, Icon) {
    return (
      <button key={key} type="button" className="nav-item" title={label} aria-label={label}
        aria-current={page === key || (key === 'meals' && page === 'foods') ? 'page' : undefined} onClick={() => select(key)}>
        <Icon size={19} /><span className="nav-copy">{label}</span>
      </button>
    );
  }

  const account = (
    <div className="account">
      {user.role === 'admin' && (admin
        ? link('today', 'Member view', LayoutDashboard)
        : link('accounts', 'Admin console', ShieldCheck))}
      {link('profile', 'Health profile', CircleUserRound)}
      <div className="identity">
        <span className="avatar" title={user.email}>{user.email[0].toUpperCase()}</span>
        <div className="nav-copy"><strong>{user.email}</strong><small>{user.role} · Group 13</small></div>
      </div>
      <button type="button" className="nav-item" onClick={logout} disabled={loggingOut} title="Log out" aria-label="Log out">
        <LogOut size={18} /><span className="nav-copy">{loggingOut ? 'Logging out…' : 'Log out'}</span>
      </button>
    </div>
  );

  return (
    <div className={compact ? 'shell compact' : 'shell'}>
      <aside className="sidebar">
        <Brand />
        <button className="collapse-nav" title={collapse} aria-label={collapse} onClick={() => setCompact(!compact)}>
          <CollapseIcon size={17} />
        </button>
        <nav aria-label="Main navigation">
          <small className="nav-copy">{admin ? 'Admin console' : 'Workspace'}</small>
          {links.map(args => link(...args))}
        </nav>
        {account}
      </aside>
      <header className="mobile-top">
        <Brand />
        <button className="avatar" aria-label="Account menu" onClick={() => setShowMenu(true)}>
          {user.email[0].toUpperCase()}
        </button>
      </header>
      <main className="content" ref={content} tabIndex={-1}>{children}</main>
      <nav className="mobile-nav" aria-label="Mobile navigation">{links.map(args => link(...args))}</nav>
      <dialog ref={menu} aria-label="Account" onClose={() => setShowMenu(false)} className="menu-sheet">
        <div className="section-heading"><h2>Account</h2>
          <button className="icon-button" aria-label="Close account" onClick={() => menu.current.close()}><X size={18} /></button>
        </div>
        {account}
      </dialog>
    </div>
  );
}
