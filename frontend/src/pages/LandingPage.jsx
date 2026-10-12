import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Database, ShieldCheck, Activity, Users, Server, ArrowRight, Layers, Lock, RefreshCw, CheckCircle2, BarChart3, FileSearch, LayoutDashboard, DatabaseBackup, Settings, Clock } from "lucide-react";

// Hook for scroll fade-in animation
function useIntersectionObserver(options = {}) {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const elementRef = useRef(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    // Small delay to ensure initial render doesn't instantly trigger if not intended
    const timeout = setTimeout(() => {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          setIsIntersecting(true);
          observer.unobserve(element);
        }
      }, { threshold: 0.2, ...options });

      observer.observe(element);
      return () => observer.disconnect();
    }, 100);

    return () => clearTimeout(timeout);
  }, [options]);

  return [elementRef, isIntersecting];
}

const FadeInSection = ({ children, delay = 0, className = "" }) => {
  const [ref, isVisible] = useIntersectionObserver();
  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 ease-out transform ${
        isVisible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-12 scale-95"
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

export default function LandingPage() {
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const features = [
    { icon: <Database className="h-6 w-6 text-crimson-600" style={{color: '#dc143c'}} />, title: "Centralized Repository", desc: "Single source of truth for all enterprise master data." },
    { icon: <ShieldCheck className="h-6 w-6 text-red-600" style={{color: '#ef4444'}} />, title: "Data Governance", desc: "Enforce quality rules and validation before data enters your systems." },
    { icon: <RefreshCw className="h-6 w-6 text-orange-600" style={{color: '#f97316'}} />, title: "Automated Workflows", desc: "Streamline creation and change requests with approval routing." },
    { icon: <Layers className="h-6 w-6 text-vermillion-500" style={{color: '#e34234'}} />, title: "BOM Management", desc: "Complex bill of materials handling across departments." },
    { icon: <Server className="h-6 w-6 text-yellow-600" style={{color: '#ca8a04'}} />, title: "ERP Integration", desc: "Seamless sync with SAP, Oracle, and other major ERPs." },
    { icon: <Lock className="h-6 w-6 text-crimson-700" style={{color: '#be123c'}} />, title: "Role-Based Access", desc: "Granular permissions for data stewards and business users." }
  ];

  const recentApprovals = [
    { id: "REQ-8492", title: "New Vendor: Acme Corp", time: "10 min ago", status: "Approved" },
    { id: "REQ-8491", title: "Material Update: Steel Coil", time: "1 hr ago", status: "Approved" },
    { id: "REQ-8490", title: "BOM Structure Change", time: "3 hrs ago", status: "Approved" },
  ];

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden font-sans text-gray-800 bg-white">
      
      {/* Classy Gradient Background - Mesh blobs changing slightly on scroll */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden transition-all duration-300 ease-linear">
        {/* Yellow top left */}
        <div 
          className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-yellow-200 opacity-50 blur-[120px]"
          style={{ transform: `translateY(${scrollY * 0.15}px) scale(${1 + scrollY * 0.0005})` }}
        ></div>
        {/* Orange top right */}
        <div 
          className="absolute top-[0%] -right-[10%] w-[60%] h-[60%] rounded-full bg-orange-200 opacity-50 blur-[120px]"
          style={{ transform: `translateY(${scrollY * -0.1}px) translateX(${scrollY * -0.05}px)` }}
        ></div>
        {/* Vermillion / Red center right */}
        <div 
          className="absolute top-[30%] right-[5%] w-[40%] h-[40%] rounded-full bg-red-200 opacity-40 blur-[100px]"
          style={{ transform: `translateY(${scrollY * -0.2}px)` }}
        ></div>
        {/* Crimson bottom left */}
        <div 
          className="absolute -bottom-[10%] -left-[10%] w-[60%] h-[60%] rounded-full bg-rose-200 opacity-50 blur-[120px]"
          style={{ transform: `translateY(${scrollY * 0.05}px) translateX(${scrollY * 0.1}px)` }}
        ></div>
      </div>

      {/* Hero Section */}
      <section className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 pt-24 pb-20 text-center">
        <FadeInSection>
          <div className="mb-8 mx-auto flex items-center justify-center transition-transform hover:scale-110 duration-300">
            <img src="/alphaxine_logo.png" alt="Alphaxine Logo" className="h-40 object-contain drop-shadow-md" />
          </div>
        </FadeInSection>
        
        <FadeInSection delay={100}>
          <h1 className="max-w-4xl text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 transition-colors duration-500">
            <span className="text-[#1a1f36] block mb-2">Control Data that</span>
            <span style={{color: '#f97316'}}>drives the enterprise.</span>
          </h1>
        </FadeInSection>

        <FadeInSection delay={200}>
          <p className="max-w-2xl mx-auto mb-10 text-xl font-medium text-gray-600">
            A Next-Generation Master Data Governance Platform built to ensure data quality, compliance, and seamless distribution across your organization.
          </p>
        </FadeInSection>

        <FadeInSection delay={300}>
          <button 
            onClick={() => navigate('/login')}
            className="group flex items-center justify-center gap-2 rounded-full px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all hover:shadow-xl hover:-translate-y-1"
            style={{background: 'linear-gradient(90deg, #f97316, #e34234)'}}
          >
            Login to Portal
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </button>
        </FadeInSection>

        {/* Dashboard Mockup Graphic to fill space */}
        <FadeInSection delay={400} className="mt-16 w-full max-w-5xl mx-auto perspective-1000">
          <div className="relative rounded-2xl bg-white/70 backdrop-blur-md border border-white/50 shadow-2xl overflow-hidden p-2 transform transition-transform duration-700 hover:rotate-1 hover:scale-[1.01]">
            <div className="rounded-xl border border-gray-100 bg-white/95 shadow-sm overflow-hidden flex flex-col h-[420px]">
              {/* Mockup Header */}
              <div className="h-12 border-b border-gray-100 bg-gray-50/80 flex items-center px-4 justify-between">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                  <div className="w-3 h-3 rounded-full bg-green-400"></div>
                </div>
                <div className="h-7 w-64 bg-white rounded-md border border-gray-200 shadow-sm flex items-center px-3 text-xs text-gray-400 font-medium">
                  Search master data...
                </div>
                <div className="w-8 h-8 rounded-full bg-orange-100 border border-orange-200 text-orange-600 flex items-center justify-center text-xs font-bold">AK</div>
              </div>
              {/* Mockup Body */}
              <div className="flex-1 p-6 flex gap-6 bg-gray-50/30">
                
                {/* Sidebar */}
                <div className="w-56 flex flex-col gap-2">
                  <div className="px-3 py-2.5 bg-orange-50 text-orange-700 rounded-lg flex items-center gap-3 text-sm font-semibold transition-colors cursor-default">
                    <LayoutDashboard className="w-4 h-4"/> Dashboard
                  </div>
                  <div className="px-3 py-2.5 text-gray-600 hover:bg-gray-100 hover:text-gray-900 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors cursor-default">
                    <DatabaseBackup className="w-4 h-4"/> Master Data
                  </div>
                  <div className="px-3 py-2.5 text-gray-600 hover:bg-gray-100 hover:text-gray-900 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors cursor-default">
                    <FileSearch className="w-4 h-4"/> Change Requests
                  </div>
                  <div className="px-3 py-2.5 text-gray-600 hover:bg-gray-100 hover:text-gray-900 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors cursor-default mt-auto">
                    <Settings className="w-4 h-4"/> Settings
                  </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col gap-5">
                  {/* Top Stats */}
                  <div className="flex gap-4">
                    <div className="h-28 flex-1 bg-white hover:bg-gradient-to-br from-white to-red-50 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-center px-5 transition-all duration-300 hover:shadow-md hover:-translate-y-1 cursor-default group">
                       <div className="flex items-center gap-3 mb-2 text-red-500">
                         <BarChart3 className="w-5 h-5 transition-transform group-hover:scale-110"/>
                         <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 group-hover:text-red-500 transition-colors">Total Records</span>
                       </div>
                       <div className="text-3xl font-bold text-gray-800">14,203</div>
                    </div>
                    <div className="h-28 flex-1 bg-white hover:bg-gradient-to-br from-white to-orange-50 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-center px-5 transition-all duration-300 hover:shadow-md hover:-translate-y-1 cursor-default group">
                       <div className="flex items-center gap-3 mb-2 text-orange-500">
                         <Activity className="w-5 h-5 transition-transform group-hover:scale-110"/>
                         <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 group-hover:text-orange-500 transition-colors">Pending Approvals</span>
                       </div>
                       <div className="text-3xl font-bold text-gray-800">28</div>
                    </div>
                    <div className="h-28 flex-1 bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col justify-center px-5 transition-all duration-300 hover:shadow-md hover:-translate-y-1 cursor-default">
                       <div className="flex items-center gap-3 mb-2 text-gray-400">
                         <ShieldCheck className="w-5 h-5"/>
                         <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">System Status</span>
                       </div>
                       <div className="text-lg font-semibold text-green-600 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div> Healthy</div>
                    </div>
                  </div>
                  
                  {/* Recent Activity List */}
                  <div className="flex-1 bg-white border border-gray-100 rounded-xl shadow-sm p-5 flex flex-col transition-all hover:shadow-md">
                     <h3 className="text-sm font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">Recent Approvals</h3>
                     <div className="space-y-4 flex-1">
                       {recentApprovals.map((item, i) => (
                         <div key={i} className="flex items-center gap-4 group cursor-default transition-all duration-200 hover:bg-gray-50 p-2 -mx-2 rounded-lg">
                           <div className="h-10 w-10 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110">
                             <CheckCircle2 className="w-5 h-5"/>
                           </div>
                           <div className="flex-1">
                             <div className="text-sm font-semibold text-gray-800 group-hover:text-orange-600 transition-colors">{item.title}</div>
                             <div className="text-xs text-gray-500 flex items-center gap-1"><Clock className="w-3 h-3"/> {item.time} &middot; ID: {item.id}</div>
                           </div>
                           <div className="text-xs font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full opacity-80 group-hover:opacity-100 transition-opacity">
                             {item.status}
                           </div>
                         </div>
                       ))}
                     </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </FadeInSection>
      </section>

      {/* Features Grid Section */}
      <section className="relative z-10 py-32 px-4 md:px-8 max-w-7xl mx-auto">
        <FadeInSection>
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-[#1a1f36] mb-4">Everything governance needs.</h2>
            <h3 className="text-3xl md:text-4xl font-bold text-gray-400">Nothing it doesn't.</h3>
          </div>
        </FadeInSection>


        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <FadeInSection key={idx} delay={idx * 150}>
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-lg transition-all hover:-translate-y-1 h-full flex flex-col items-start text-left">
                <div className="mb-6 p-4 bg-gray-50 rounded-xl shadow-inner border border-gray-100">
                  {feature.icon}
                </div>
                <h4 className="text-xl font-bold text-[#1a1f36] mb-3">{feature.title}</h4>
                <p className="text-gray-600 leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            </FadeInSection>
          ))}
        </div>
      </section>

      {/* Workflow Section */}
      <section className="relative z-10 py-32 px-4 md:px-8 max-w-7xl mx-auto">
        <FadeInSection>
          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-2xl shadow-red-900/5 border border-red-50 flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 space-y-8">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-sm font-semibold mb-6">
                  <FileSearch className="w-4 h-4" /> Data Quality
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-[#1a1f36] leading-tight">
                  Govern data before it enters your systems.
                </h2>
              </div>
              <p className="text-lg text-gray-600 leading-relaxed">
                Catch duplicates, enforce naming conventions, and route new material or vendor requests through appropriate approval channels without writing any custom code.
              </p>
              <ul className="space-y-5">
                {['Real-time validation rules', 'Configurable approval matrices', 'Full audit trails and change documents'].map((item, i) => (
                  <li key={i} className="flex items-center gap-4 text-gray-700 font-medium bg-gray-50/50 p-3 rounded-lg border border-gray-100">
                    <div className="flex-shrink-0 h-8 w-8 rounded-full bg-white shadow-sm flex items-center justify-center border border-gray-100">
                      <ShieldCheck className="h-4 w-4 text-[#e34234]" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="flex-1 w-full bg-gradient-to-br from-gray-50 to-orange-50/30 rounded-2xl p-6 md:p-10 flex flex-col gap-5 border border-gray-100 relative overflow-hidden">
              <div className="absolute -bottom-10 -right-10 opacity-5 transform rotate-12 scale-150">
                <Database className="w-64 h-64 text-[#dc143c]" />
              </div>
              
              {/* Data Flow Graphic */}
              <div className="bg-white p-5 rounded-xl shadow-md border border-gray-100 relative z-10">
                <div className="flex justify-between items-center mb-3 border-b border-gray-50 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                    <span className="text-sm font-bold text-gray-700">Material Request #4029</span>
                  </div>
                  <span className="text-xs bg-amber-50 border border-amber-200 text-amber-700 px-2.5 py-1 rounded-full font-semibold tracking-wide">Pending Review</span>
                </div>
                <div className="font-semibold text-[#1a1f36] text-lg">Create new Raw Material: Steel Coil</div>
                <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                  <div className="flex -space-x-2">
                    <div className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white"></div>
                    <div className="w-6 h-6 rounded-full bg-gray-300 border-2 border-white"></div>
                  </div>
                  <span>Waiting on Data Steward approval</span>
                </div>
              </div>
              
              <div className="bg-white p-5 rounded-xl shadow-md border border-gray-100 relative z-10 transform translate-x-6">
                <div className="flex justify-between items-center mb-3 border-b border-gray-50 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-400"></div>
                    <span className="text-sm font-bold text-gray-700">Vendor Synchronization</span>
                  </div>
                  <span className="text-xs bg-green-50 border border-green-200 text-green-700 px-2.5 py-1 rounded-full font-semibold tracking-wide">Completed</span>
                </div>
                <div className="font-semibold text-[#1a1f36] text-lg">Pushed 12 verified vendors to ERP</div>
                <div className="mt-3 w-full bg-gray-100 rounded-full h-1.5"><div className="bg-green-400 h-1.5 rounded-full w-full"></div></div>
              </div>
              
            </div>
          </div>
        </FadeInSection>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-12 text-center border-t border-gray-100 bg-white/50">
        <div className="mx-auto flex items-center justify-center mb-4 transition-opacity hover:opacity-80">
          <img src="/alphaxine_logo.png" alt="Alphaxine Logo" className="h-10 object-contain grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all duration-300" />
        </div>
        <p className="text-gray-400 text-sm font-medium">
          &copy; {new Date().getFullYear()} Alphaxine MDG Platform. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
