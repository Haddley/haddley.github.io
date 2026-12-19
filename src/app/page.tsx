import Image from 'next/image';
import Link from 'next/link';
import { getVisibleBlogPosts } from '@/lib/posts';
import { posterOf } from '@/lib/poster';
import PosterPicture from '@/components/PosterPicture';

export default async function Home() {
  const recentPosts = await getVisibleBlogPosts();
  const heroImages = recentPosts
    .map(p => posterOf(p, 'banner'))
    .filter((img): img is string => !!img)
    .slice(0, 6);

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        .gradient-btn {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          color: #0f1e3d;
          border: none;
          padding: 12px 32px;
          border-radius: 8px;
          font-weight: 700;
          text-decoration: none;
          display: inline-block;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(245, 158, 11, 0.4);
          letter-spacing: 0.02em;
        }
        .gradient-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(245, 158, 11, 0.6);
          color: #0f1e3d;
        }
      `}} />
      {/* Hero Section */}
      <section data-bs-version="5.1" className="header14 cid-so66lOsJnC mbr-fullscreen" id="header14-5" style={{ position: 'relative', overflow: 'hidden' }}>
        {/* Navy-stained image strip */}
        {heroImages.length > 0 && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', zIndex: 0 }}>
            {heroImages.map((src, i) => (
              <div key={i} style={{ flex: 1, overflow: 'hidden' }}>
                <PosterPicture
                  src={src}
                  loading="eager"
                  ariaHidden
                  style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.25) sepia(1) hue-rotate(200deg) saturate(2)' }}
                />
              </div>
            ))}
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(15, 30, 61, 0.55)' }} />
          </div>
        )}
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="row justify-content-center align-items-center">
            <div className="col-12 col-md-6 image-wrapper">
              <Image 
                src="/assets/images/home/15018162-1.jpeg"
                alt="Neil Haddley"
                width={500}
                height={500}
                priority
              />
            </div>
            <div className="col-12 col-md">
              <div className="text-wrapper">
                <h1 className="mbr-section-title mbr-fonts-style mb-3 display-2">
                  <strong>Hi, I&apos;m Neil Haddley</strong>
                </h1>
                <p className="mbr-text mbr-fonts-style display-7">
                  I help organizations to connect with clients, comply with regulations, and automate workflows.
                </p>
                <div className="mbr-section-btn mt-3">
                  <Link 
                    href="/posts" 
                    className="btn gradient-btn display-4"
                  >
                    Blog Posts
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Section */}
      <section data-bs-version="5.1" className="image2 cid-tPzDVBdeT6" id="image2-ai">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-12 col-lg-6">
              <div className="image-wrapper">
                <Link href="/posts/claudecode13">
                  <Image
                    src="/assets/images/claudecode13/Screenshot-2026-06-04-at-12.51.20-PM.webp"
                    alt="Claude Code generating a Dataverse solution"
                    width={600}
                    height={400}
                  />
                </Link>
                <p className="mbr-description mbr-fonts-style pt-2 align-center display-4">
                  Claude Code generating a Dataverse solution
                </p>
              </div>
            </div>
            <div className="col-12 col-lg">
              <div className="text-wrapper">
                <h3 className="mbr-section-title mbr-fonts-style mb-3 display-5">
                  <strong>AI</strong>
                </h3>
                <p className="mbr-text mbr-fonts-style display-7">
                  I use{' '}
                  <Link href="/posts/claudecode1" className="text-primary">
                    Claude Code
                  </Link>
                  {' '}to build agentic workflows, custom skills, and AI-assisted tools — from generating{' '}
                  <Link href="/posts/claudecode13" className="text-primary">
                    Dataverse solutions
                  </Link>
                  {' '}to producing{' '}
                  <Link href="/posts/claudecode14" className="text-primary">
                    litigation summaries
                  </Link>
                  {'. '}
                  I use{' '}
                  <Link href="/posts/LLM-Wiki/" className="text-primary">
                    LLM Wiki
                  </Link>
                  {' '}— where an LLM synthesizes raw data into an interlinked knowledge base — as an alternative to{' '}
                  <Link href="/posts/langchain/" className="text-primary">
                    RAG
                  </Link>
                  {'. '}
                  I also build no-code AI agents with{' '}
                  <Link href="/posts/blogcopilotstudio" className="text-primary">
                    Copilot Studio
                  </Link>
                  {'.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Microsoft Azure Section */}
      <section data-bs-version="5.1" className="image1 cid-so67cSs55y" id="image1-7">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-12 col-lg-6">
              <div className="image-wrapper">
                <Link href="/posts/spring-boot-2">
                  <Image 
                    src="/assets/images/home/screen-shot-2021-02-05-at-1.31.11-pm.webp"
                    alt="Azure"
                    width={600}
                    height={400}
                  />
                </Link>
                <p className="mbr-description mbr-fonts-style pt-2 align-center display-4">
                  Microsoft Azure Resource Group
                </p>
              </div>
            </div>
            <div className="col-12 col-lg">
              <div className="text-wrapper">
                <h3 className="mbr-section-title mbr-fonts-style mb-3 display-5">
                  <strong>Microsoft Azure</strong>
                </h3>
                <p className="mbr-text mbr-fonts-style display-7">
                  I use my understanding of{' '}
                  <Link href="/posts/npm" className="text-primary">
                    Node.js
                  </Link>
                  ,{' '}
                  <Link href="/posts/dotnet-core-part1" className="text-primary">
                    .NET Core
                  </Link>
                  {' '}and{' '}
                  <Link href="/posts/spring-boot" className="text-primary">
                    Java Spring
                  </Link>
                  {' '}to create web sites, web applications and back-end services using JavaScript, C++, C# and Java
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Microsoft 365 Section */}
      <section data-bs-version="5.1" className="image2 cid-tPzDVBdeT6" id="image2-6sk">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-12 col-lg-6">
              <div className="image-wrapper">
                <Link href="/posts/purview">
                  <Image 
                    src="/assets/images/home/screen-shot-2021-02-04-at-2.13.37-pm.webp"
                    alt="Microsoft Office 365"
                    width={600}
                    height={400}
                  />
                </Link>
                <p className="mbr-description mbr-fonts-style mt-2 align-center display-4">
                  Microsoft 365 admin center
                </p>
              </div>
            </div>
            <div className="col-12 col-lg">
              <div className="text-wrapper">
                <h3 className="mbr-section-title mbr-fonts-style mb-3 display-5">
                  <strong>Microsoft 365</strong>
                </h3>
                <p className="mbr-text mbr-fonts-style display-7">
                  I use my understanding of Microsoft 365 to improve the way my clients share documents, protect data, find people and develop a corporate identity.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ionic Framework Section */}
      <section data-bs-version="5.1" className="image1 cid-so6g9moZwH" id="image1-8">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-12 col-lg-6">
              <div className="image-wrapper">
                <a href="https://haddley.github.io/directory/www/index.html" target="_blank" rel="noopener noreferrer">
                  <Image 
                    src="/assets/images/home/screen-shot-2021-02-06-at-3.55.19-pm.webp"
                    alt="Ionic"
                    width={600}
                    height={400}
                  />
                </a>
                <p className="mbr-description mbr-fonts-style pt-2 align-center display-4">
                  Ionic Framework
                </p>
              </div>
            </div>
            <div className="col-12 col-lg">
              <div className="text-wrapper">
                <h3 className="mbr-section-title mbr-fonts-style mb-3 display-5">
                  <strong>Ionic Framework</strong>
                </h3>
                <p className="mbr-text mbr-fonts-style display-7">
                  I use my understanding of{' '}
                  <Link href="/posts/ionic" className="text-primary">
                    Ionic
                  </Link>
                  {' '}to create{' '}
                  <a href="https://haddley.github.io/directory/www/index.html" className="text-primary" target="_blank" rel="noopener noreferrer">
                    corporate
                  </a>
                  {' '}and{' '}
                  <a href="https://haddley.github.io/flappy/www/index.html" className="text-primary" target="_blank" rel="noopener noreferrer">
                    less serious
                  </a>
                  {' '}mobile applications.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Amazon AWS Section */}
      <section data-bs-version="5.1" className="image2 cid-so62ilvPop" id="image2-2">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-12 col-lg-6">
              <div className="image-wrapper">
                <Link href="/posts/aspnetcoreawseks">
                  <Image 
                    src="/assets/images/home/amazon-eks-google-chrome-8-16-2021-9-39-05-pm-1644x1069.webp"
                    alt="Amazon EKS"
                    width={600}
                    height={400}
                  />
                </Link>
                <p className="mbr-description mbr-fonts-style mt-2 align-center display-4">
                  Amazon Elastic Kubernetes Service (Amazon EKS)
                </p>
              </div>
            </div>
            <div className="col-12 col-lg">
              <div className="text-wrapper">
                <h3 className="mbr-section-title mbr-fonts-style mb-3 display-5">
                  <strong>Amazon AWS</strong>
                </h3>
                <p className="mbr-text mbr-fonts-style display-7">
                  I use my understanding of Amazon AWS to manage cloud infrastructure.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}