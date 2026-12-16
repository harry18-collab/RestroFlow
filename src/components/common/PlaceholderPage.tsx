import type { LucideIcon } from 'lucide-react'
import { ArrowRight, Sparkles } from 'lucide-react'

interface PlaceholderStat { icon: LucideIcon; label: string; value: string }
interface PlaceholderPageProps { eyebrow: string; title: string; description: string; icon: LucideIcon; stats: PlaceholderStat[] }

export function PlaceholderPage({ eyebrow, title, description, icon: Icon, stats }: PlaceholderPageProps) {
  return <div className="placeholder-page"><div className="placeholder-hero"><div className="placeholder-copy"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p><button className="button button-primary">Explore workspace <ArrowRight size={16} /></button></div><div className="placeholder-art"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-circle"><Icon size={45} strokeWidth={1.5} /></div><span className="art-sparkle sparkle-one"><Sparkles size={17} /></span><span className="art-sparkle sparkle-two">✳</span></div></div><div className="placeholder-stats">{stats.map(({ icon: StatIcon, label, value }) => <div className="placeholder-stat" key={label}><span className="metric-icon"><StatIcon size={18} /></span><span><strong>{value}</strong><small>{label}</small></span></div>)}<div className="placeholder-note"><span className="online-dot" /> Ready to grow with your restaurant</div></div><div className="build-card"><span className="build-icon"><Sparkles size={17} /></span><div><strong>Your next great shift starts here.</strong><p>This is a starter workspace. The tools your team needs can be added as RestroFlow grows.</p></div><ArrowRight size={17} /></div></div>
}
