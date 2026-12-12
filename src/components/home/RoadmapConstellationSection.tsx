import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  Play,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import whyChooseLogo from "../../assets/award/why-choose-skillverse.png";
import mindStone from "../../assets/infinity-stones/mind-stone.png";
import spaceStone from "../../assets/infinity-stones/space_stone.png";
import powerStone from "../../assets/infinity-stones/power_stone.png";
import timeStone from "../../assets/infinity-stones/time_stone.png";
import realityStone from "../../assets/infinity-stones/reality_stone.png";
import soulStone from "../../assets/infinity-stones/soul_stone.png";
import StoneDemoModal, {
  StoneDemoConfig,
  StoneDemoId,
} from "./StoneDemoModal";
import SectionHeaderHUD from "./SectionHeaderHUD";
import "./RoadmapConstellationSection.css";

interface RoadmapStoneItem extends StoneDemoConfig {
  shortLabel: string;
  description: string;
  demoHint: string;
  inPort: "left" | "right" | "top";
  outPort: "right" | "left" | "bottom";
}

interface Point {
  x: number;
  y: number;
}

interface OrthogonalSegment {
  id: string;
  d: string;
  start: Point;
  end: Point;
  color1: string;
  color2: string;
  fromIndex: number;
  toIndex: number;
  arrowPos: Point;
  arrowDir: "right" | "down" | "left" | "up";
  secondaryArrow?: { pos: Point; dir: "right" | "down" | "left" | "up" };
  badgePos?: Point;
  badgeText?: string;
  isReturnLoop?: boolean;
}

function buildRoundedOrthogonalPath(pts: Point[], radius = 14): string {
  if (pts.length < 2) return "";
  if (pts.length === 2) {
    return `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y}`;
  }

  const parts: string[] = [`M ${pts[0].x} ${pts[0].y}`];

  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const next = pts[i + 1];

    const vInX = curr.x - prev.x;
    const vInY = curr.y - prev.y;
    const lenIn = Math.hypot(vInX, vInY);

    const vOutX = next.x - curr.x;
    const vOutY = next.y - curr.y;
    const lenOut = Math.hypot(vOutX, vOutY);

    if (lenIn === 0 || lenOut === 0) {
      parts.push(`L ${curr.x} ${curr.y}`);
      continue;
    }

    const rc = Math.min(radius, lenIn / 2, lenOut / 2);
    const entryX = curr.x - (vInX / lenIn) * rc;
    const entryY = curr.y - (vInY / lenIn) * rc;
    const exitX = curr.x + (vOutX / lenOut) * rc;
    const exitY = curr.y + (vOutY / lenOut) * rc;

    parts.push(`L ${entryX} ${entryY}`);
    parts.push(`Q ${curr.x} ${curr.y} ${exitX} ${exitY}`);
  }

  const last = pts[pts.length - 1];
  parts.push(`L ${last.x} ${last.y}`);
  return parts.join(" ");
}

function getChevronPoints(dir: "right" | "down" | "left" | "up"): string {
  switch (dir) {
    case "right":
      return "-4,-5 5,0 -4,5";
    case "left":
      return "4,-5 -5,0 4,5";
    case "down":
      return "-5,-4 0,5 5,-4";
    case "up":
      return "-5,4 0,-5 5,4";
  }
}

const ROADMAP_STONES: RoadmapStoneItem[] = [
  {
    id: "career-advisor",
    stepNumber: "BƯỚC 01",
    phaseLabel: "KHÁM PHÁ & ĐỊNH HƯỚNG",
    shortLabel: "Định hướng AI",
    title: "Cố vấn nghề nghiệp AI",
    description:
      "Trò chuyện cùng chuyên gia AI & mascot Meowl 24/7 để phân tích năng lực, xu hướng thị trường và chọn đúng nghề mục tiêu.",
    demoHint: "Meowl AI tự phân tích & lập lộ trình",
    stoneImage: mindStone,
    stoneName: "Mind Stone",
    glowColor: "#ffd43b",
    ctaText: "Trò chuyện cùng cố vấn AI",
    ctaRoute: "/chatbot",
    inPort: "left",
    outPort: "right",
  },
  {
    id: "ai-roadmap",
    stepNumber: "BƯỚC 02",
    phaseLabel: "THIẾT LẬP LỘ TRÌNH",
    shortLabel: "Lộ trình & Mentor",
    title: "Lộ trình học bằng AI",
    description:
      "Làm trắc nghiệm đầu vào để AI cá nhân hóa từng chặng học và ghép đôi ngay Mentor được xác thực đồng hành 1:1.",
    demoHint: "Test đầu vào & tìm Mentor xác thực",
    stoneImage: spaceStone,
    stoneName: "Space Stone",
    glowColor: "#4dabf7",
    ctaText: "Tạo lộ trình AI của bạn",
    ctaRoute: "/journey",
    inPort: "left",
    outPort: "bottom",
  },
  {
    id: "interactive-learning",
    stepNumber: "BƯỚC 03",
    phaseLabel: "RÈN LUYỆN THỰC CHIẾN",
    shortLabel: "Học tương tác",
    title: "Học tập tương tác",
    description:
      "Học qua bài giảng Micro-learning tinh gọn, tình huống thực chiến đa ngành và nhiệm vụ dự án sát thực tế doanh nghiệp.",
    demoHint: "Xử lý tình huống thực chiến nhận XP ngay",
    stoneImage: powerStone,
    stoneName: "Power Stone",
    glowColor: "#00e5ff",
    ctaText: "Khám phá kho khóa học",
    ctaRoute: "/courses",
    inPort: "top",
    outPort: "left",
  },
  {
    id: "instant-feedback",
    stepNumber: "BƯỚC 04",
    phaseLabel: "ĐÁNH GIÁ & TỐI ƯU",
    shortLabel: "Phản hồi tức thì",
    title: "Phản hồi tức thì",
    description:
      "Nhận chấm điểm tự động và gợi ý tối ưu chi tiết theo thời gian thực cho từng bài nộp, dự án từ AI và chuyên gia.",
    demoHint: "AI đánh giá bài nộp & tối ưu điểm số",
    stoneImage: timeStone,
    stoneName: "Time Stone",
    glowColor: "#51cf66",
    ctaText: "Trải nghiệm học & chấm AI",
    ctaRoute: "/courses",
    inPort: "right",
    outPort: "bottom",
  },
  {
    id: "verified-certificate",
    stepNumber: "BƯỚC 05",
    phaseLabel: "BẢO CHỨNG NĂNG LỰC",
    shortLabel: "Chứng chỉ số",
    title: "Chứng chỉ được công nhận",
    description:
      "Sở hữu chứng chỉ năng lực gắn mã Serial tra cứu công khai sau khi hoàn thành dự án, tạo uy tín với nhà tuyển dụng.",
    demoHint: "Tra cứu mã Serial xác thực chứng chỉ",
    stoneImage: realityStone,
    stoneName: "Reality Stone",
    glowColor: "#ff6b6b",
    ctaText: "Khám phá lộ trình cấp chứng chỉ",
    ctaRoute: "/journey",
    inPort: "top",
    outPort: "right",
  },
  {
    id: "smart-portfolio",
    stepNumber: "BƯỚC 06",
    phaseLabel: "BỨT TỐC SỰ NGHIỆP",
    shortLabel: "Portfolio & 1-Click CV",
    title: "Hồ sơ thông minh",
    description:
      "Tự động gom dự án, chứng chỉ vào Portfolio có Slug riêng, chỉ 1 click tạo ngay CV chuẩn ATS và khép kín vòng lặp thăng tiến.",
    demoHint: "Slug riêng & 1-Click tạo ngay CV",
    stoneImage: soulStone,
    stoneName: "Soul Stone",
    glowColor: "#ff922b",
    ctaText: "Tạo Portfolio & CV thông minh",
    ctaRoute: "/portfolio",
    inPort: "left",
    outPort: "bottom",
  },
];

const RoadmapConstellationSection: React.FC = () => {
  const [activatedStars, setActivatedStars] = useState<number[]>([]);
  const [selectedDemoId, setSelectedDemoId] = useState<StoneDemoId | null>(
    null,
  );
  const [segments, setSegments] = useState<OrthogonalSegment[]>([]);
  const [svgSize, setSvgSize] = useState({ width: 1200, height: 960 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Intersection Observer for revealing cards smoothly
  useEffect(() => {
    if (typeof window === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(
              entry.target.getAttribute("data-star-index") || "0",
              10,
            );
            setActivatedStars((prev) =>
              prev.includes(index) ? prev : [...prev, index],
            );
          }
        });
      },
      { threshold: 0.18, rootMargin: "-20px" },
    );

    const nodes = document.querySelectorAll(".sv-ortho-stone-card");
    nodes.forEach((node) => observer.observe(node));

    return () => observer.disconnect();
  }, []);

  // Compute 90-degree Orthogonal Snake + Closed-Loop Coordinates using layout offsets (immune to hover/scroll transforms)
  const updateOrthogonalPaths = useCallback(() => {
    const container = containerRef.current;
    const gridEl = container?.querySelector(
      ".sv-ortho-stones-grid",
    ) as HTMLElement | null;

    if (!container || !gridEl || window.innerWidth < 860) {
      setSegments([]);
      return;
    }

    const cWidth = container.offsetWidth;
    const cHeight = container.offsetHeight;
    if (cWidth === 0 || cHeight === 0) return;

    setSvgSize({ width: cWidth, height: cHeight });

    const gLeft = gridEl.offsetLeft;
    const gTop = gridEl.offsetTop;

    const boxes = ROADMAP_STONES.map((_, idx) => {
      const el = document.getElementById(`sv-stone-card-${idx}`);
      if (!el) return null;
      const left = gLeft + el.offsetLeft;
      const top = gTop + el.offsetTop;
      const right = left + el.offsetWidth;
      const bottom = top + el.offsetHeight;
      return {
        left,
        right,
        top,
        bottom,
        cx: (left + right) / 2,
        cy: (top + bottom) / 2,
      };
    });

    if (boxes.some((b) => b === null)) return;
    const b = boxes as {
      left: number;
      right: number;
      top: number;
      bottom: number;
      cx: number;
      cy: number;
    }[];

    const built: OrthogonalSegment[] = [];

    // 1. Row 1 Horizontal: Card 0 (Left) -> Card 1 (Right)
    const p0Out: Point = { x: b[0].right, y: b[0].cy };
    const p1In: Point = { x: b[1].left, y: b[1].cy };
    built.push({
      id: "ortho-0-1",
      d: buildRoundedOrthogonalPath([p0Out, p1In]),
      start: p0Out,
      end: p1In,
      color1: ROADMAP_STONES[0].glowColor,
      color2: ROADMAP_STONES[1].glowColor,
      fromIndex: 0,
      toIndex: 1,
      arrowPos: { x: (p0Out.x + p1In.x) / 2, y: p0Out.y },
      arrowDir: "right",
    });

    // 2. Right Column Perpendicular Drop: Card 1 (Row 1 Right) -> Card 2 (Row 2 Right)
    const p1Out: Point = { x: b[1].cx, y: b[1].bottom };
    const p2In: Point = { x: b[2].cx, y: b[2].top };
    built.push({
      id: "ortho-1-2",
      d: buildRoundedOrthogonalPath([p1Out, p2In]),
      start: p1Out,
      end: p2In,
      color1: ROADMAP_STONES[1].glowColor,
      color2: ROADMAP_STONES[2].glowColor,
      fromIndex: 1,
      toIndex: 2,
      arrowPos: { x: p1Out.x, y: (p1Out.y + p2In.y) / 2 },
      arrowDir: "down",
    });

    // 3. Row 2 Horizontal Reverse: Card 2 (Row 2 Right) -> Card 3 (Row 2 Left)
    const p2Out: Point = { x: b[2].left, y: b[2].cy };
    const p3In: Point = { x: b[3].right, y: b[3].cy };
    built.push({
      id: "ortho-2-3",
      d: buildRoundedOrthogonalPath([p2Out, p3In]),
      start: p2Out,
      end: p3In,
      color1: ROADMAP_STONES[2].glowColor,
      color2: ROADMAP_STONES[3].glowColor,
      fromIndex: 2,
      toIndex: 3,
      arrowPos: { x: (p2Out.x + p3In.x) / 2, y: p2Out.y },
      arrowDir: "left",
    });

    // 4. Left Column Perpendicular Drop: Card 3 (Row 2 Left) -> Card 4 (Row 3 Left)
    const p3Out: Point = { x: b[3].cx, y: b[3].bottom };
    const p4In: Point = { x: b[4].cx, y: b[4].top };
    built.push({
      id: "ortho-3-4",
      d: buildRoundedOrthogonalPath([p3Out, p4In]),
      start: p3Out,
      end: p4In,
      color1: ROADMAP_STONES[3].glowColor,
      color2: ROADMAP_STONES[4].glowColor,
      fromIndex: 3,
      toIndex: 4,
      arrowPos: { x: p3Out.x, y: (p3Out.y + p4In.y) / 2 },
      arrowDir: "down",
    });

    // 5. Row 3 Horizontal: Card 4 (Row 3 Left) -> Card 5 (Row 3 Right)
    const p4Out: Point = { x: b[4].right, y: b[4].cy };
    const p5In: Point = { x: b[5].left, y: b[5].cy };
    built.push({
      id: "ortho-4-5",
      d: buildRoundedOrthogonalPath([p4Out, p5In]),
      start: p4Out,
      end: p5In,
      color1: ROADMAP_STONES[4].glowColor,
      color2: ROADMAP_STONES[5].glowColor,
      fromIndex: 4,
      toIndex: 5,
      arrowPos: { x: (p4Out.x + p5In.x) / 2, y: p4Out.y },
      arrowDir: "right",
    });

    // 6. Closed-Loop Orthogonal Return Track:
    // Card 5 Bottom -> Straight Down -> 90° Left along Bottom Rail -> 90° Up Left Outer Rail -> 90° Right into Card 0 Left
    const bottomRailY = Math.min(cHeight - 18, b[5].bottom + 36);
    const leftRailX = Math.max(14, b[0].left - 32);

    const loopWaypoints: Point[] = [
      { x: b[5].cx, y: b[5].bottom },
      { x: b[5].cx, y: bottomRailY },
      { x: leftRailX, y: bottomRailY },
      { x: leftRailX, y: b[0].cy },
      { x: b[0].left, y: b[0].cy },
    ];

    built.push({
      id: "ortho-loop-5-0",
      d: buildRoundedOrthogonalPath(loopWaypoints, 14),
      start: { x: b[5].cx, y: b[5].bottom },
      end: { x: b[0].left, y: b[0].cy },
      color1: ROADMAP_STONES[5].glowColor,
      color2: ROADMAP_STONES[0].glowColor,
      fromIndex: 0,
      toIndex: 5,
      arrowPos: { x: leftRailX, y: b[3].cy },
      arrowDir: "up",
      secondaryArrow: {
        pos: { x: (leftRailX + b[0].left) / 2, y: b[0].cy },
        dir: "right",
      },
      badgePos: {
        x: (b[4].cx + b[5].cx) / 2,
        y: bottomRailY,
      },
      badgeText: "↺ CHU TRÌNH KHÉP KÍN: TIẾP TỤC NÂNG CẤP SỰ NGHIỆP CÙNG AI",
      isReturnLoop: true,
    });

    setSegments(built);
  }, []);

  useEffect(() => {
    updateOrthogonalPaths();
    window.addEventListener("resize", updateOrthogonalPaths);

    const container = containerRef.current;
    let resizeObs: ResizeObserver | null = null;
    if (container && typeof ResizeObserver !== "undefined") {
      resizeObs = new ResizeObserver(() => updateOrthogonalPaths());
      resizeObs.observe(container);
    }

    return () => {
      window.removeEventListener("resize", updateOrthogonalPaths);
      resizeObs?.disconnect();
    };
  }, [updateOrthogonalPaths]);

  const activeDemoConfig =
    ROADMAP_STONES.find((s) => s.id === selectedDemoId) || null;

  return (
    <section
      className="constellation-section__galaxy-bg"
      id="tai-sao-chon-skillverse"
      aria-labelledby="why-skillverse-heading"
    >
      <div className="constellation__galaxy-bg sv-compact-constellation-bg">
        <div className="section-container">
          <div className="sv-roadmap-section-header">
            <SectionHeaderHUD
              id="why-skillverse-heading"
              indexLabel="02"
              eyebrow="LỘ TRÌNH 6 BƯỚC KHÉP KÍN"
              titlePrefix="Tại sao chọn"
              titleHighlight="SkillVerse?"
              imageIconSrc={whyChooseLogo}
              imageIconAlt="Biểu tượng Tại sao chọn SkillVerse"
              imageFrameless={true}
              microNote="Nhấn vào từng viên đá để trải nghiệm trực tiếp tính năng"
            />

            {/* Quick Closed-Loop Navigation Strip */}
            <nav
              className="sv-closed-loop-strip"
              aria-label="Chu trình 6 bước học tập khép kín tại SkillVerse"
            >
              {ROADMAP_STONES.map((item, idx) => (
                <React.Fragment key={item.id}>
                  <button
                    type="button"
                    className="sv-loop-step-pill"
                    onClick={() => setSelectedDemoId(item.id)}
                    style={
                      {
                        "--pill-color": item.glowColor,
                      } as React.CSSProperties
                    }
                  >
                    <span className="sv-loop-step-num">0{idx + 1}</span>
                    <span className="sv-loop-step-label">{item.shortLabel}</span>
                  </button>
                  {idx < ROADMAP_STONES.length - 1 && (
                    <ArrowRight
                      size={14}
                      className="sv-loop-step-arrow"
                      aria-hidden="true"
                    />
                  )}
                </React.Fragment>
              ))}
              <span
                className="sv-loop-cycle-tag"
                title="Lộ trình phát triển liên tục khép kín"
              >
                <RefreshCw size={13} />
                <span>Khép kín</span>
              </span>
            </nav>
          </div>

          {/* Compact 2-Per-Row Orthogonal Closed-Loop Grid */}
          <div className="sv-ortho-roadmap-stage" ref={containerRef}>
            {/* SVG 90-Degree Orthogonal Circuit Layer */}
            {segments.length > 0 && (
              <svg
                className="sv-roadmap-circuit-svg"
                viewBox={`0 0 ${svgSize.width} ${svgSize.height}`}
                width={svgSize.width}
                height={svgSize.height}
                aria-hidden="true"
              >
                <defs>
                  {segments.map((seg) => (
                    <linearGradient
                      key={`grad-${seg.id}`}
                      id={`grad-${seg.id}`}
                      gradientUnits="userSpaceOnUse"
                      x1={seg.start.x}
                      y1={seg.start.y}
                      x2={seg.end.x}
                      y2={seg.end.y}
                    >
                      <stop
                        offset="0%"
                        stopColor={seg.color1}
                        stopOpacity="1"
                      />
                      <stop offset="50%" stopColor="#38bdf8" stopOpacity="1" />
                      <stop
                        offset="100%"
                        stopColor={seg.color2}
                        stopOpacity="1"
                      />
                    </linearGradient>
                  ))}
                </defs>

                {segments.map((seg) => {
                  const isSegActive =
                    activatedStars.includes(seg.fromIndex) &&
                    activatedStars.includes(seg.toIndex);
                  return (
                  <g
                    key={seg.id}
                    className={`sv-circuit-group ${isSegActive ? "is-active" : ""} ${seg.isReturnLoop ? "is-return-loop" : ""}`}
                  >
                    {/* Orthogonal Outer Track */}
                    <path
                      d={seg.d}
                      className="sv-circuit-rail-bg"
                      stroke={`url(#grad-${seg.id})`}
                    />
                    {/* Animated Energy Stream */}
                    <path
                      d={seg.d}
                      className="sv-circuit-rail-flow"
                      stroke={`url(#grad-${seg.id})`}
                    />

                    {/* Midpoint Directional Node */}
                    <g
                      transform={`translate(${seg.arrowPos.x}, ${seg.arrowPos.y})`}
                    >
                      <circle r="11" className="sv-ortho-arrow-node" />
                      <polygon
                        points={getChevronPoints(seg.arrowDir)}
                        className="sv-ortho-arrow-icon"
                      />
                    </g>

                    {/* Entry Arrow back into Step 01 */}
                    {seg.secondaryArrow && (
                      <g
                        transform={`translate(${seg.secondaryArrow.pos.x}, ${seg.secondaryArrow.pos.y})`}
                      >
                        <polygon
                          points={getChevronPoints(seg.secondaryArrow.dir)}
                          className="sv-ortho-arrow-icon"
                        />
                      </g>
                    )}

                    {/* Bottom Horizontal Closed-Loop Badge */}
                    {seg.badgePos && seg.badgeText && (
                      <g
                        transform={`translate(${seg.badgePos.x}, ${seg.badgePos.y})`}
                      >
                        <rect
                          x="-232"
                          y="-15"
                          width="464"
                          height="30"
                          rx="15"
                          className="sv-circuit-badge-bg return-loop"
                        />
                        <text
                          x="0"
                          y="4"
                          textAnchor="middle"
                          className="sv-circuit-badge-text return-loop"
                        >
                          {seg.badgeText}
                        </text>
                      </g>
                    )}
                  </g>
                  );
                })}
              </svg>
            )}

            {/* 2-Column x 3-Row Compact Stones Grid */}
            <div className="sv-ortho-stones-grid">
              {ROADMAP_STONES.map((stone, index) => (
                  <article
                    key={stone.id}
                    id={`sv-stone-card-${index}`}
                    className={`sv-ortho-stone-card sv-stone-pos-${index} ${activatedStars.includes(index) ? "active" : ""}`}
                    data-star-index={index}
                    onClick={() => setSelectedDemoId(stone.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={`${stone.stepNumber}: ${stone.title} – Nhấn để trải nghiệm trực tiếp`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedDemoId(stone.id);
                      }
                    }}
                    style={
                      {
                        "--stone-glow-color": stone.glowColor,
                      } as React.CSSProperties
                    }
                  >
                    {/* Terminal Ports matching Orthogonal Circuit Entry/Exit */}
                    <span
                      className={`sv-card-port sv-port-${stone.inPort}`}
                      aria-hidden="true"
                    />
                    <span
                      className={`sv-card-port sv-port-${stone.outPort}`}
                      aria-hidden="true"
                    />

                    {/* Compact Glowing Infinity Stone Medallion */}
                    <div className="sv-compact-stone-visual">
                      <div
                        className="sv-compact-stone-glow"
                        style={{ backgroundColor: stone.glowColor }}
                      />
                      <img
                        src={stone.stoneImage}
                        alt={`${stone.stoneName} – ${stone.title}`}
                        className="sv-compact-stone-img"
                        loading="lazy"
                      />
                    </div>

                    {/* Compact Structured Card Info (Text Only - No Icon beside title) */}
                    <div className="sv-compact-stone-body">
                      <div className="sv-stone-step-meta">
                        <span
                          className="sv-stone-step-num"
                          style={{
                            borderColor: stone.glowColor,
                            color: stone.glowColor,
                          }}
                        >
                          {stone.stepNumber}
                        </span>
                        <span className="sv-stone-phase-tag">
                          {stone.phaseLabel}
                        </span>
                      </div>

                      <div className="sv-compact-title-row">
                        <h3 className="sv-compact-stone-title">{stone.title}</h3>
                      </div>

                      <p className="sv-compact-stone-desc">
                        {stone.description}
                      </p>

                      <div className="sv-compact-demo-footer">
                        <span className="sv-stone-demo-hint">
                          {stone.demoHint}
                        </span>
                        <span
                          className="sv-stone-demo-btn"
                          style={{ borderColor: stone.glowColor }}
                        >
                          <Play size={12} fill="currentColor" />
                          <span>Thử ngay</span>
                        </span>
                      </div>
                    </div>
                  </article>
              ))}
            </div>

            {/* Mobile Vertical Orthogonal Loop Note */}
            <div className="sv-mobile-loop-closure">
              <RefreshCw size={16} />
              <span>
                Sau Bước 06 (Portfolio &amp; 1-Click CV), chu trình khép kín quay
                về Bước 01 để tiếp tục nâng cấp sự nghiệp lên cấp độ mới!
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Stone Demo Modal */}
      <StoneDemoModal
        stone={activeDemoConfig}
        onClose={() => setSelectedDemoId(null)}
        onSelectStone={(id) => setSelectedDemoId(id)}
        allStones={ROADMAP_STONES}
      />
    </section>
  );
};

export default RoadmapConstellationSection;
