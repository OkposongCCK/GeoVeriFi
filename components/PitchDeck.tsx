import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { 
  Play, Pause, ChevronLeft, ChevronRight, Download, Sparkles, 
  Target, AlertCircle, ShieldCheck, TrendingUp, DollarSign, PieChart, Users,
  CheckCircle2, RefreshCw, Layers, Presentation, Gift
} from 'lucide-react';

interface Slide {
  id: number;
  title: string;
  subtitle: string;
  category: string;
  content: string[];
  metrics?: { label: string; value: string; trend?: string }[];
  bullets?: { title: string; desc: string }[];
  highlight?: string;
}

export const PitchDeck: React.FC<{ onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void }> = ({ onShowToast }) => {
  const [deckType, setDeckType] = useState<'investment' | 'grant' | 'seed1m'>('investment');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Reset current slide when toggling deck types
  useEffect(() => {
    setCurrentSlide(0);
    setIsPlaying(false);
  }, [deckType]);

  const slides: Slide[] = [
    {
      id: 1,
      category: "THE VISION",
      title: "GeoVeriFi: Trust At Scale",
      subtitle: "Next-Generation Spatial Auditing & Multi-Modal Verification",
      content: [
        "Traditional auditing is slow, easily manipulated, and lacks geographical verification.",
        "GeoVeriFi bridges the trust gap by merging real-time GIS planning with tamper-proof cryptographic ledgers and Gemini multi-modal intelligence."
      ],
      highlight: "Establishing absolute proof of impact for NGOs, global sovereign funds, and governments.",
      metrics: [
        { label: "Platform Trust Score", value: "99.8%", trend: "+2.4% vs industry" },
        { label: "Verification Latency", value: "< 2 Mins", trend: "-95% reduction" }
      ]
    },
    {
      id: 2,
      category: "THE OPPORTUNITY",
      title: "The $45B Accountability Leak",
      subtitle: "Traditional compliance fails in remote and rural sectors",
      content: [
        "Contractor GPS spoofing and fabricated site evidence drain billions annually.",
        "Manual on-site evaluation is dangerous, expensive, and logistically unfeasible.",
        "Stakeholders are demanding direct, spatial, and cryptographic proof of resource utilization before releasing tranches."
      ],
      bullets: [
        { title: "GPS Spoofing & Manipulation", desc: "Contractors submit photos taken miles away from physical sites, deceiving PMs." },
        { title: "No Real-Time Verification", desc: "Audit reports are processed months after allocation, rendering them reactive." },
        { title: "High Evaluation Overhead", desc: "Traditional auditing consumes up to 15% of total project budgets in travel costs." }
      ]
    },
    {
      id: 3,
      category: "OUR PRODUCT",
      title: "Three Pillars of Verification",
      subtitle: "Seamless spatial compliance, cryptographic ledger, & live AI stream",
      content: [
        "Our unified web-portal gives managers, evaluators, and system admins absolute validation."
      ],
      bullets: [
        { title: "Live Field Stream (Gemini-Powered)", desc: "Field workers connect via live audio/video feed. Gemini instantly checks for spoofed backdrops, matching surroundings, and ambient audio." },
        { title: "GIS Planning & Map Layers", desc: "Interactive spatial coordinate analysis, environmental risk overlays, and localized impact assessments." },
        { title: "Immutable Ledger Studio", desc: "Every transaction, budget change, and evidence upload is cryptographically signed and stored." }
      ]
    },
    {
      id: 4,
      category: "BUSINESS MODEL",
      title: "Monetizing Trust: Tiered SaaS",
      subtitle: "Predictable, high-margin revenue built on active governance demand",
      content: [
        "Flexible tiers designed to scale from local regional projects to international sovereign aid programs."
      ],
      bullets: [
        { title: "Community Access (Free)", desc: "For community members, community representatives, and local project monitors—granting public access to non-sensitive project information once required community membership tasks are completed." },
        { title: "Pro Tier ($499/mo per Organization)", desc: "Adds complete GIS analysis layers, advanced monitoring engine, and offline evidence storage." },
        { title: "Enterprise Tier ($1,999/mo per Organization)", desc: "Unlocks real-time Gemini Live audio/video stream verification, full API integrations, and customized security audit rails." }
      ]
    },
    {
      id: 5,
      category: "MARKET SIZE",
      title: "A Rapidly Expanding $12.4B Market",
      subtitle: "Capitalizing on mandatory regulatory compliance and ESG verification",
      content: [
        "Global development, international AID, and corporate ESG reporting are undergoing a mandatory transition towards digital spatial accountability."
      ],
      metrics: [
        { label: "Total Addressable Market", value: "$12.4 Billion", trend: "Sovereign Aid + ESG compliance" },
        { label: "Target SOM (Year 3)", value: "$185 Million", trend: "1.5% market share target" },
        { label: "CAGR Growth Rate", value: "24.3%", trend: "Driven by strict EU/UN auditing directives" }
      ]
    },
    {
      id: 6,
      category: "FINANCIALS",
      title: "Projected Scaling & Gross Margins",
      subtitle: "High operating leverage with SaaS subscription model",
      content: [
        "GeoVeriFi achieves highly efficient growth with an estimated gross margin of 85% due to cloud-native serverless infrastructure."
      ],
      metrics: [
        { label: "Year 1 ARR", value: "$1.2 Million", trend: "30 Enterprise clients, 100 Pro accounts" },
        { label: "Year 2 ARR", value: "$4.5 Million", trend: "Rapid land-and-expand with global NGOs" },
        { label: "Year 3 ARR", value: "$11.8 Million", trend: "Expansion into governmental auditing" }
      ]
    },
    {
      id: 7,
      category: deckType === 'investment' 
        ? "THE INVESTMENT ASK" 
        : deckType === 'grant' 
          ? "THE GRANT REQUEST" 
          : "THE SEED ROUND ASK",
      title: deckType === 'investment' 
        ? "Raising $1.5M Seed Round" 
        : deckType === 'grant' 
          ? "Requesting $500,000 Grant" 
          : "Raising $1,000,000 Seed",
      subtitle: deckType === 'investment' 
        ? "Accelerating engineering excellence and NGO market capture" 
        : deckType === 'grant' 
          ? "Maximizing field auditing accountability and social impact" 
          : "Structured capital allocation to establish absolute scale",
      content: deckType === 'investment' ? [
        "We are raising capital to extend our AI models, secure key certifications, and scale our developer ecosystem."
      ] : deckType === 'grant' ? [
        "We are requesting a $500,000 strategic grant to scale our auditing platform, launch rural digital pilots, and empower community verification."
      ] : [
        "We are raising a $1,000,000 Seed Round to accelerate our core technology roadmap, scale operations, and fund strategic market expansion."
      ],
      bullets: deckType === 'investment' ? [
        { title: "50% Product & Engineering", desc: "Build mobile offline-first SDKs, Gemini-based 3D terrain analysis, and smart contract ledger bridges." },
        { title: "30% Sales & Go-To-Market", desc: "Establish direct partnerships with major development banks and UN branches." },
        { title: "20% Security & Compliance", desc: "Complete SOC2 Type II audit, government spatial clearances, and zero-trust validations." }
      ] : deckType === 'grant' ? [
        { title: "50% Product & Engineering", desc: "Build low-bandwidth offline mobile field tools, decentralized ledger verification, and open access portals." },
        { title: "30% Rural & NGO Deployment", desc: "Enable non-profits and local governance groups to access premium verification suites with zero overhead." },
        { title: "20% Impact Assessment", desc: "Publish transparent open audits and compile compliance metrics for regulatory review." }
      ] : [
        { title: "50% ($500,000) - R&D & Tech", desc: "Product development, engineering, AI, GIS, mobile applications, and platform completion." },
        { title: "20% ($200,000) - Specialist Hire", desc: "Hiring software engineers, AI specialists, GIS experts, product managers, and operations personnel." },
        { title: "10% ($100,000) - Dev Infrastructure", desc: "Cloud infrastructure, cybersecurity, APIs, and development tools." },
        { title: "10% ($100,000) - Go-To-Market", desc: "Customer pilots, partnerships with governments and NGOs, and market validation." },
        { title: "5% ($50,000) - Legal & Patents", desc: "Legal, compliance, certifications, and intellectual property." },
        { title: "5% ($50,000) - Reserves", desc: "Working capital and contingency." }
      ]
    }
  ];

  // Auto-play interval
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, slides.length]);

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const exportToPDF = async () => {
    try {
      setIsExporting(true);
      const deckName = deckType === 'investment' 
        ? "Investor Pitch Deck" 
        : deckType === 'grant' 
          ? "Grant Proposal Deck" 
          : "Seed Round ($1M) Deck";
      onShowToast(`Compiling ${deckName} slides into PDF format...`, "info");

      // Landscape A4 doc: 297mm x 210mm
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      // Set palette colors based on deck type
      let colR = 37, colG = 99, colB = 235; // blue-600
      if (deckType === 'grant') {
        colR = 79; colG = 70; colB = 229; // indigo-600
      } else if (deckType === 'seed1m') {
        colR = 5; colG = 150; colB = 105; // emerald-600
      }

      slides.forEach((slide, index) => {
        if (index > 0) {
          doc.addPage();
        }

        // Draw professional background and border
        doc.setFillColor(248, 250, 252); // slate-50
        doc.rect(0, 0, 297, 210, 'F');

        // Draw modern header bar
        doc.setFillColor(15, 23, 42); // slate-900 (dark banner)
        doc.rect(0, 0, 297, 28, 'F');

        // Header Title
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        const displayType = deckType === 'investment' 
          ? "INVESTOR PITCH" 
          : deckType === 'grant' 
            ? "GRANT PROPOSAL" 
            : "SEED INVESTMENT ($1M)";
        doc.text(`GEOVERIFI  |  ${displayType} DECK`, 15, 17);

        // Header Category Badge
        doc.setFillColor(colR, colG, colB);
        doc.rect(225, 10, 57, 8, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(7.5);
        doc.setFont("helvetica", "bold");
        doc.text(slide.category, 253, 15, { align: 'center' });

        // Slide Content Area
        // Title
        doc.setTextColor(15, 23, 42);
        doc.setFontSize(21);
        doc.setFont("helvetica", "bold");
        doc.text(slide.title, 15, 45);

        // Subtitle
        doc.setTextColor(71, 85, 105);
        doc.setFontSize(10.5);
        doc.setFont("helvetica", "oblique");
        doc.text(slide.subtitle, 15, 52);

        // Accent divider
        doc.setDrawColor(226, 232, 240); // slate-200
        doc.setLineWidth(0.5);
        doc.line(15, 57, 282, 57);

        // Body Content Paragraphs (Left side mostly)
        doc.setTextColor(51, 65, 85);
        doc.setFontSize(9.5);
        doc.setFont("helvetica", "normal");

        let yOffset = 66;
        slide.content.forEach((paragraph) => {
          const splitText = doc.splitTextToSize(paragraph, 140);
          splitText.forEach((line: string) => {
            doc.text(line, 15, yOffset);
            yOffset += 5;
          });
          yOffset += 4;
        });

        // Highlights Card
        if (slide.highlight) {
          doc.setFillColor(239, 246, 255); // blue-50
          doc.rect(15, yOffset + 2, 140, 20, 'F');
          doc.setDrawColor(191, 219, 254); // blue-200
          doc.setLineWidth(0.5);
          doc.rect(15, yOffset + 2, 140, 20, 'S');

          doc.setTextColor(29, 78, 216); // blue-700
          doc.setFont("helvetica", "bold");
          doc.setFontSize(8.5);
          doc.text("CORE STRATEGY:", 20, yOffset + 8);
          
          doc.setTextColor(30, 41, 59); // slate-800
          doc.setFont("helvetica", "normal");
          doc.setFontSize(8.5);
          const splitHighlight = doc.splitTextToSize(slide.highlight, 130);
          doc.text(splitHighlight, 20, yOffset + 13);
        }

        // Metrics Grid (Right column, if any)
        if (slide.metrics) {
          let metricY = 66;
          doc.setTextColor(15, 23, 42);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(12);
          doc.text("KEY PERFORMANCE METRICS", 175, 45);

          slide.metrics.forEach((m) => {
            doc.setFillColor(255, 255, 255);
            doc.rect(175, metricY, 107, 24, 'F');
            doc.setDrawColor(241, 245, 249); // slate-100
            doc.rect(175, metricY, 107, 24, 'S');

            // Metric Value
            doc.setTextColor(colR, colG, colB);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(18);
            doc.text(m.value, 182, metricY + 10);

            // Metric Label
            doc.setTextColor(100, 116, 139); // slate-500
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8);
            doc.text(m.label, 182, metricY + 16);

            // Trend indicator
            if (m.trend) {
              doc.setTextColor(16, 185, 129); // emerald-500
              doc.setFont("helvetica", "bold");
              doc.setFontSize(8);
              doc.text(m.trend, 182, metricY + 21);
            }

            metricY += 28;
          });
        }

        // Bullets Grid (Right column, if any)
        if (slide.bullets) {
          let bulletY = 64;
          doc.setTextColor(15, 23, 42);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(11.5);
          doc.text("STRATEGIC BREAKDOWN", 175, 45);

          const isCompact = slide.bullets.length > 4;

          slide.bullets.forEach((b) => {
            // Bullet icon marker
            doc.setFillColor(colR, colG, colB);
            doc.circle(177, bulletY + 1.5, 1, 'F');

            // Bullet Title
            doc.setTextColor(15, 23, 42);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(isCompact ? 8 : 9);
            doc.text(b.title, 181, bulletY + 3);

            // Bullet description
            doc.setTextColor(71, 85, 105);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(isCompact ? 7.5 : 8);
            const splitDesc = doc.splitTextToSize(b.desc, 96);
            doc.text(splitDesc, 181, bulletY + (isCompact ? 6.5 : 7));

            bulletY += (isCompact ? 11 : 15) + (splitDesc.length > 1 ? (splitDesc.length - 1) * (isCompact ? 2.5 : 3) : 0);
          });
        }

        // Draw elegant footer on every page
        doc.setFillColor(15, 23, 42);
        doc.rect(0, 198, 297, 12, 'F');

        doc.setTextColor(148, 163, 184); // slate-400
        doc.setFontSize(7.5);
        doc.setFont("helvetica", "normal");
        doc.text("© 2026 DestineDesmondWorldwide. All rights reserved.", 15, 205);
        doc.text("CONFIDENTIAL  -  INVESTOR PROPRIETARY", 125, 205);
        doc.text(`Slide ${index + 1} of ${slides.length}`, 260, 205);
      });

      // Save document
      const filename = deckType === 'investment' 
        ? "GeoVeriFi_Investment_Pitch_Deck.pdf" 
        : deckType === 'grant'
          ? "GeoVeriFi_Grant_Proposal_Deck.pdf"
          : "GeoVeriFi_Seed_1M_Pitch_Deck.pdf";
      doc.save(filename);
      onShowToast(`${deckName} downloaded successfully as PDF!`, "success");
    } catch (err) {
      console.error(err);
      onShowToast("Failed to compile or download the PDF file.", "error");
    } finally {
      setIsExporting(false);
    }
  };

  const activeSlideObj = slides[currentSlide];

  return (
    <div className="bg-slate-900 text-white rounded-2xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col h-full min-h-[580px]" id="pitch-deck-container">
      {/* Top action bar */}
      <div className="p-4 bg-slate-950 border-b border-slate-800 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        
        {/* Title and Deck Selector Tabs */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="text-amber-400 animate-pulse" size={18} />
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-200">
              Interactive Pitch Portal
            </h4>
          </div>

          <div className="flex flex-wrap bg-slate-900 p-1 rounded-xl border border-slate-800 gap-1">
            <button
              onClick={() => setDeckType('investment')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                deckType === 'investment' 
                  ? 'bg-blue-600 text-white shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Presentation size={14} />
              Investment Deck ($1.5M)
            </button>
            <button
              onClick={() => setDeckType('grant')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                deckType === 'grant' 
                  ? 'bg-indigo-600 text-white shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Gift size={14} />
              Grant Deck ($500K)
            </button>
            <button
              onClick={() => setDeckType('seed1m')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                deckType === 'seed1m' 
                  ? 'bg-emerald-600 text-white shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <DollarSign size={14} />
              Seed Deck ($1M)
            </button>
          </div>
        </div>

        {/* Play/Download Buttons */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              isPlaying 
                ? 'bg-amber-500 text-slate-950' 
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {isPlaying ? <Pause size={12} /> : <Play size={12} />}
            {isPlaying ? "Autoplay On" : "Autoplay"}
          </button>
          
          <button
            onClick={exportToPDF}
            disabled={isExporting}
            className={`flex items-center gap-2 px-4 py-1.5 text-white rounded-lg text-xs font-black uppercase tracking-wider transition-all shadow-lg disabled:opacity-50 active:scale-95 ${
              deckType === 'investment' 
                ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-900/30' 
                : deckType === 'grant'
                  ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-900/30'
                  : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-900/30'
            }`}
          >
            {isExporting ? (
              <RefreshCw className="animate-spin" size={12} />
            ) : (
              <Download size={12} />
            )}
            Download PDF
          </button>
        </div>
      </div>

      {/* Main presentation screen */}
      <div className="flex-1 p-8 flex flex-col lg:flex-row gap-8 items-stretch overflow-y-auto">
        
        {/* Left Side: Slide content */}
        <div className="flex-1 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className={`inline-block px-3 py-1 border rounded-full text-[10px] font-black tracking-widest uppercase ${
              deckType === 'investment'
                ? 'bg-blue-500/15 border-blue-500/30 text-blue-400'
                : deckType === 'grant'
                  ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400'
                  : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
            }`}>
              {activeSlideObj.category}
            </div>
            
            <h1 className="text-3xl font-black tracking-tight text-white leading-tight">
              {activeSlideObj.title}
            </h1>
            
            <p className="text-sm font-medium text-slate-400 italic">
              {activeSlideObj.subtitle}
            </p>

            <div className="h-[1px] bg-gradient-to-r from-slate-700 to-transparent my-4" />

            <div className="space-y-3 text-sm text-slate-300 leading-relaxed max-w-xl">
              {activeSlideObj.content.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>

          {activeSlideObj.highlight && (
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
              <span className={`text-[10px] font-bold uppercase tracking-widest ${
                deckType === 'investment' ? 'text-blue-400' : deckType === 'grant' ? 'text-indigo-400' : 'text-emerald-400'
              }`}>
                {deckType === 'investment' ? 'Core Strategy' : deckType === 'grant' ? 'Social Impact' : 'Strategic Roadmap'}
              </span>
              <p className="text-xs text-slate-200 font-medium mt-1">
                {activeSlideObj.highlight}
              </p>
            </div>
          )}
        </div>

        {/* Right Side: Specific visual details */}
        <div className="w-full lg:w-[380px] bg-slate-950 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h5 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-800 pb-2">
              Slide Analytics & Metrics
            </h5>

            {activeSlideObj.metrics && (
              <div className="space-y-4">
                {activeSlideObj.metrics.map((m, i) => (
                  <div key={i} className="p-4 bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 transition-all">
                    <p className={`text-2xl font-black tracking-tight ${
                      deckType === 'investment' ? 'text-blue-400' : deckType === 'grant' ? 'text-indigo-400' : 'text-emerald-400'
                    }`}>
                      {m.value}
                    </p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
                      {m.label}
                    </p>
                    {m.trend && (
                      <span className="text-[10px] font-bold text-emerald-400 inline-block mt-2 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                        {m.trend}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeSlideObj.bullets && (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {activeSlideObj.bullets.map((b, i) => (
                  <div key={i} className="flex gap-2.5">
                    <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                      deckType === 'investment' ? 'bg-blue-500' : deckType === 'grant' ? 'bg-indigo-500' : 'bg-emerald-500'
                    }`} />
                    <div>
                      <p className="text-xs font-bold text-slate-200">
                        {b.title}
                      </p>
                      <p className="text-[11px] text-slate-400 leading-normal mt-0.5">
                        {b.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="text-[9px] font-mono text-slate-500 text-center mt-6">
            GEOVERIFI CORP. INVESTOR & GRANT MATERIALS
          </div>
        </div>
      </div>

      {/* Footer / Controls bar */}
      <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                setCurrentSlide(idx);
                setIsPlaying(false);
              }}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                idx === currentSlide 
                  ? deckType === 'investment' 
                    ? 'bg-blue-500 w-6' 
                    : deckType === 'grant' 
                      ? 'bg-indigo-500 w-6' 
                      : 'bg-emerald-500 w-6'
                  : 'bg-slate-700 hover:bg-slate-500'
              }`}
              title={`Slide ${idx + 1}`}
            />
          ))}
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs font-mono text-slate-400">
            Slide {currentSlide + 1} of {slides.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
              title="Previous Slide"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={handleNext}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
              title="Next Slide"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="bg-slate-950 px-6 py-2 text-center border-t border-slate-900">
        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
          &copy; 2026 DestineDesmondWorldwide. All rights reserved.
        </p>
      </div>
    </div>
  );
};
