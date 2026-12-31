
import { Icon } from '../../material-icon';
import { editorial } from '../../../content/editorial';
import { localizedPost } from '../../../content/post-translations';
import remarkGfm from 'remark-gfm';
import { careerDescription, careerRole, careerTerm, careerDate } from '../../../content/career-translations';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AboutRedirect } from '../../about-redirect';
import { LiveBlog, LiveArticle } from '../../editorial-live';
import { JournalFeature, JournalMasthead, JournalArchive } from '../../journal-feature';
import { ArticleOpening } from '../../article-opening';
import { ReactionSummary } from '../../post-reactions';
import { AdminPanel } from '../../admin-panel';
import type { Metadata } from 'next';
import Markdown from 'react-markdown';
import { normalizeMarkdown } from '../../../content/normalize-markdown';
import { withPortfolioSource } from '../../outbound-link';
import { dictionaries, https, isLocale, locales, translate, type Locale } from '../../../content';
import projects from '../../../content/projects.json';
import timeline from '../../../content/timeline.json';
import certifications from '../../../content/certifications.json';
import skills from '../../../content/skills.json';
import posts from '../../../content/posts.json';
import { News } from '../../news';
import { Playground } from '../../playground';
import { ProjectCard } from '../../project-card';
import { ProjectDetail } from '../../project-detail';
import { HomeHeroPortrait } from '../../home-hero-portrait';
import { HeroGrid } from '../../interaction-effects';
import { HeroLight } from '../../hero-light';
import { HeroText } from '../../hero-text';
import { PrintButton } from '../../print-button';
import { CertificateGallery } from '../../certificate-gallery';
import { TimelineHighlight } from '../../timeline-highlight';
import { ContactCube } from '../../contact-cube';

type Props = { params: Promise<{ locale: string; segments?: string[] }> };
const readingMinutes = (body: string) => Math.max(1, Math.ceil(body.trim().split(/\s+/).length / 220));
const links = [
  ['about', 'menu.about'], ['certifications', 'html.home.certifications'], ['projects', 'menu.projects'],
  ['blog', 'menu.blog'], ['contact', 'menu.contact'],
];
const linkedIn = withPortfolioSource('https://www.linkedin.com/in/wellnas/');
const staticRoutes = [[], ...links.map(([slug]) => [slug]), ['cv'], ['admin'], ['blog', 'read'], ['about', 'personality-test'],
  ...projects.map(({ id }) => ['project', id]), ...posts.map(({ slug }) => ['blog', slug])];

export function generateStaticParams() {
  return locales.flatMap((locale) => staticRoutes.map((segments) => ({ locale, segments })));
}

function title(locale: Locale, segments: string[]) {
  const [section, slug] = segments;
  if (!section) return translate(locale, 'menu.home');
  if (section === 'project') return projects.find((project) => project.id === slug)?.title;
  if (section === 'blog' && slug) {
    const post = posts.find((item) => item.slug === slug);
    return post && localizedPost(post, locale).title;
  }
  if (section === 'cv') return 'Curriculum Vitae';
  if (section === 'admin') return 'Gestão editorial';
  if (section === 'about' && slug) return translate(locale, 'html.about.personality.title');
  const key = links.find(([route]) => route === section)?.[1];
  return key ? translate(locale, key) : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, segments = [] } = await params;
  if (!isLocale(locale)) return {};
  const pageTitle = title(locale, segments);
  return { title: pageTitle ?? { absolute: 'Wellington do Nascimento' },
    ...(segments[0] === 'admin' ? { robots: { index: false, follow: false } } : {}) };
}

export default async function Page({ params }: Props) {
  const { locale, segments = [] } = await params;
  if (!isLocale(locale)) notFound();
  const localizedPosts = posts.map((post) => localizedPost(post, locale));
  const [featuredPost, ...archivePosts] = [...localizedPosts].sort((a, b) => b.date.localeCompare(a.date));
  const path = (suffix: string) => '/' + locale + suffix;
  const t = (key: string) => translate(locale, key);
  const e = editorial(locale);
  const [section, slug] = segments;
  const allowed = staticRoutes.some((route) => route.join('/') === segments.join('/'));
  if (!allowed) notFound();
  const heading = title(locale, segments);
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });
  const groupedTimeline = Object.entries(Object.groupBy([...timeline].sort((a, b) => (b.startDate ?? b.formationStartDate ?? '').localeCompare(a.startDate ?? a.formationStartDate ?? '')), (entry) => (entry.startDate ?? entry.formationStartDate ?? '').slice(0, 4) || '—')).sort(([a], [b]) => b.localeCompare(a));

  if (section === 'about' && !slug) return <AboutRedirect locale={locale} />;
  if (section === 'admin') return <AdminPanel />;
  if (section === 'blog' && slug === 'read') return <section className="wrap section"><LiveArticle locale={locale} /></section>;

  if (!section) return <>
    <div className="home-showcase">
      <HeroLight />
    <section className="hero home-hero">
      <HeroGrid />
      <div className="hero-trails" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></div>
      <div className="wrap hero-inner">
        <div>
          <HeroText as="h1">Wellington do Nascimento<span className="hero-dot">.</span></HeroText>
          <HeroText as="p">Full Stack Developer · UI/UX</HeroText>
          {!section && <HeroText as="p" className="home-hero-statement">{e[0]}<br /><span>{e[1]}</span></HeroText>}
          {!section && <div className="home-hero-actions"><Link className="ui-button ui-button--light" href={path('/projects')}>{t('menu.projects')} <Icon name="arrow_outward" /></Link><Link className="ui-button ui-button--outline-light" href={path('#sobre-mim')}>{t('menu.about')} <Icon name="arrow_downward" /></Link></div>}
        </div>
        <HomeHeroPortrait />
      </div>
    </section>
      <Playground locale={locale} />
    </div>
      <section id="sobre-mim" className="wrap section experience-section">
        <h2>{t('html.about.experience.title')}</h2>
        <div className="career-timeline"><TimelineHighlight />{groupedTimeline.map(([year, entries]) => <section className="career-year" key={year}>
          <h3 className="career-year-label" aria-label={year}><span className="career-year-full">{year}</span><span className="career-year-short" aria-hidden="true">{year.slice(-2)}</span></h3>
          <ol className="career-events">{entries?.map((entry) => {
            const organization = entry.company ?? entry.formationType;
            const location = entry.jobLocation ?? entry.formationLocation;
            const contract = entry.jobContract;
            const website = https(entry.companyLink);
            const tags = entry.jobtags ?? entry.formationtags ?? [];
            const careerIndex = timeline.indexOf(entry);
            return <li key={entry.id + '-' + organization} className="career-event"
              style={{ '--event-color': entry.color || '#9871f6' } as React.CSSProperties}>
              <header className="career-header">
                <div className="career-identity">
                  {entry.companyLogo && <img className="career-logo" src={entry.companyLogo} alt="" width="48" height="48" loading="lazy" />}
                  <div>
                    {organization && <span className="career-company">{organization}</span>}
                    <h4>{careerRole(locale, careerIndex, entry.jobRole ?? entry.formationRole ?? entry.title)}</h4>
                  </div>
                </div>
                <span className="career-period"><Icon name="calendar_today" />{careerDate(locale, entry.date ?? year)}</span>
              </header>
              <div className="career-body">
                <p>{careerDescription(locale, careerIndex, entry.jobDescription ?? entry.formationDescription ?? entry.description)}</p>
                {tags.length > 0 && <ul className="career-tags">{tags.slice(0, 6).map((tag) => <li key={tag}>{careerTerm(locale, tag)}</li>)}</ul>}
                {tags.length > 6 && <details className="career-more">
                  <summary>{t('html.home.viewMore')} <span>+{tags.length - 6}</span></summary>
                  <ul className="career-tags">{tags.slice(6).map((tag) => <li key={tag}>{careerTerm(locale, tag)}</li>)}</ul>
                </details>}
              </div>
              {(location || contract || website) && <div className="career-meta">
                {location && <span><Icon name="location_on" />{careerTerm(locale, location)}</span>}
                {contract && <span><Icon name="work" />{careerTerm(locale, contract)}</span>}
                {website && <a className="ui-button ui-button--outline-light" href={withPortfolioSource(website)}>
                  {t('html.about.experience.company.button')} <Icon name="arrow_outward" />
                </a>}
              </div>}
            </li>;
          })}</ol>
        </section>)}</div>
      </section>
      <section className="wrap home-next"><HeroGrid /><div className="home-next-copy"><h2>{e[2]}<br /><span>{e[3]}</span></h2><p>{e[4]}</p><Link className="ui-button ui-button--light" href={path('/contact')}>{t('menu.contact')} <Icon name="arrow_outward" /></Link></div><ContactCube locale={locale} playAgain={dictionaries[locale].cube.playAgain} victoryCopy={dictionaries[locale].cube.victory} /></section>
  </>;

  if (section === 'project') {
    const project = projects.find(({ id }) => id === slug);
    if (!project) notFound();
    return <ProjectDetail project={project} locale={locale} />;
  }

  if (section === 'cv') return <section className="wrap section cv-page" lang={locale}>
    <div className="cv-controls"><Link href={path('/contact')}><Icon name="arrow_back" /> {t('menu.contact')}</Link><PrintButton label={e[21]} /></div>
    <header className="cv-heading" lang="pt-BR"><span className="page-kicker">Curriculum Vitae</span><h1>Wellington do Nascimento</h1><p>Full Stack Developer · UI/UX</p><p>Rio de Janeiro, Brasil · <a href="mailto:dev.wellnascimento@gmail.com">dev.wellnascimento@gmail.com</a> · <a href={linkedIn}>LinkedIn</a></p></header>
    <h2>{t('html.about.experience.title')}</h2><div className="cv-entries" lang="pt-BR">{timeline.filter((entry) => entry.jobRole).map((entry) => <article key={entry.id + '-' + entry.company}><h3>{careerRole(locale, timeline.indexOf(entry), entry.jobRole)}</h3><strong>{entry.company} · {careerDate(locale, entry.date ?? "")}</strong><p>{careerDescription(locale, timeline.indexOf(entry), entry.jobDescription)}</p></article>)}</div>
    <h2>{t('html.about.skills.title')}</h2><div>{skills.map((group) => <p key={group.name}><strong>{group.name}: </strong>{group.items.map(({ name }) => name).join(' · ')}</p>)}</div>
  </section>;

  return <section className={'wrap section page-section page-' + section}>
    {section !== 'contact' && section !== 'blog' && section !== 'certifications' && section !== 'projects' && <h1>{heading}</h1>}
    {section === 'projects' && <><header className="projects-masthead"><div><h1>{heading}</h1><p className="editorial-lead">{e[19]}</p></div><div className="projects-masthead-art" aria-hidden="true"><i /><i /><i /></div></header><div className="cards">{projects.map((project) => <ProjectCard key={project.id} project={project} locale={locale} visitLabel={t('html.home.visit')} />)}</div></>}
    {section === 'certifications' && <CertificateGallery locale={locale} />}
    {section === 'blog' && !slug && <>
      <JournalMasthead title={e[5]} description={e[6]} label={t('menu.blog')} />
      <LiveBlog locale={locale}><>
      {featuredPost && <JournalFeature title={featuredPost.title} description={featuredPost.description}
        href={path('/blog/' + featuredPost.slug)} label={e[8]}
        reactions={<ReactionSummary locale={locale} />}
        meta={date.format(new Date(featuredPost.date)) + ' · ' + readingMinutes(featuredPost.body) + ' ' + e[12]} />}
      {archivePosts.length > 0 && <div className="journal-heading"><h2>{e[7]}</h2></div>}
      <JournalArchive entries={archivePosts.map(post => ({ title:post.title, description:post.description, href:path('/blog/' + post.slug), meta:date.format(new Date(post.date)) + ' · ' + readingMinutes(post.body) + ' ' + e[12], reactions:<ReactionSummary locale={locale} /> }))} />
      </></LiveBlog>
      <News />
      <div className="journal-follow"><div><h2>{e[9]}</h2><p>{e[10]}</p></div><a className="ui-button ui-button--light" href={linkedIn}>{e[11]} <Icon name="arrow_outward" /></a></div>
    </>}
    {section === 'blog' && slug && localizedPosts.filter((post) => post.slug === slug).map((post) =>
      <LiveArticle locale={locale} slug={post.slug} key={post.slug}><article className="article journal-article">
        <ArticleOpening artworkSeed={post.slug} backHref={path('/blog')} backLabel={t('menu.blog')} title={post.title}
          summary={post.description === post.body.trim().split(/\n\s*\n/)[0]?.trim() ? undefined : post.description}
          meta={<>Wellington do Nascimento · <time dateTime={post.date}>{date.format(new Date(post.date))}</time> · {readingMinutes(post.body)} {e[12]}</>} />
        <div className="article-prose"><Markdown skipHtml remarkPlugins={[remarkGfm]} components={{
          a: ({ href, title, children }) => <a href={href && withPortfolioSource(href)} title={title}>{children}</a>,
        }}>{normalizeMarkdown(post.body, post.title)}</Markdown></div>
        <aside className="article-next"><h2>{e[13]}</h2>{localizedPosts.filter((other) => other.slug !== slug).map((other) => <Link key={other.slug} href={path('/blog/' + other.slug)}>{other.title} <Icon name="arrow_outward" /></Link>)}</aside>
      </article></LiveArticle>)}
    {section === 'contact' && <div className="contact-page">
      <header className="contact-hero">
        <div className="contact-hero-copy"><h1>{e[14]}</h1><p>{e[15]}</p></div>
        <div className="contact-grid">
          <a className="contact-tile" href="mailto:dev.wellnascimento@gmail.com"><Icon name="mail" /><div><strong>E-mail</strong><small>dev.wellnascimento@gmail.com</small></div><Icon name="arrow_outward" /></a>
          <a className="contact-tile" href={linkedIn}><span aria-hidden="true">in</span><div><strong>LinkedIn</strong><small>@wellnas</small></div><Icon name="arrow_outward" /></a>
        </div>
      </header>
      <section className="contact-resume"><div><h2>{e[16]}</h2><p>{e[17]}</p></div><Link className="ui-button ui-button--primary" href={path('/cv')}>{e[18]} <Icon name="arrow_outward" /></Link></section>
    </div>}
    {section === 'about' && slug && <div className="personality-result"><img src="/images/MBTI/16personalities-intp.svg" alt="" /><div><span className="page-kicker">INTP-T</span><p>{t('html.about.personality.description')}</p><a href={withPortfolioSource('https://www.16personalities.com/intp-personality')}>16Personalities <Icon name="arrow_outward" /></a></div></div>}
  </section>;
}
