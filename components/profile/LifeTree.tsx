"use client";

import React, { useRef, useEffect, useState } from "react";
import dynamic from "next/dynamic";

// 因为 ForceGraph2D 依赖 window，必须用 dynamic 导入并禁用 SSR
const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), {
  ssr: false,
});

// 构造 Mock 数据：包含心灯创建者、当前用户、上下级，以及大量无关节点
const generateMockData = () => {
  const nodes: any[] = [];
  const links: any[] = [];

  // 1. 心灯创建者（根节点）
  nodes.push({ id: "root", name: "心灯创建者", type: "root" });

  // 2. 当前用户及其上下级
  nodes.push({ id: "up1", name: "引路人 A", type: "up" });
  nodes.push({ id: "me", name: "我", type: "self" });
  nodes.push({ id: "down1", name: "同修 B", type: "down" });
  nodes.push({ id: "down2", name: "同修 C", type: "down" });

  // 建立与当前用户有关的连线 (带方向)
  links.push({ source: "root", target: "up1", isMyFlow: false });
  links.push({ source: "up1", target: "me", isMyFlow: true }); // 我的上级流向我是高亮流光
  links.push({ source: "me", target: "down1", isMyFlow: true }); // 我流向下级是高亮流光
  links.push({ source: "me", target: "down2", isMyFlow: true });

  // 3. 生成一堆无关的普通节点和连线（模拟全局几百人的网络）
  for (let i = 0; i < 150; i++) {
    const id = `other-${i}`;
    nodes.push({ id, name: `用户 ${i}`, type: "other" });
    
    // 随机挂载在其他节点下，形成网状
    const target = i === 0 ? "root" : `other-${Math.floor(Math.random() * i)}`;
    links.push({ source: target, target: id, isMyFlow: false });
  }

  return { nodes, links };
};

export default function LifeTree() {
  const [data, setData] = useState<{ nodes: any[]; links: any[] }>({ nodes: [], links: [] });
  const graphRef = useRef<any>(null);

  useEffect(() => {
    setData(generateMockData());
  }, []);

  // 等数据加载完，自动居中缩放
  useEffect(() => {
    if (graphRef.current && data.nodes.length > 0) {
      setTimeout(() => {
        graphRef.current.zoomToFit(400, 50);
      }, 500);
    }
  }, [data]);

  return (
    <div className="w-full h-full relative">
      {data.nodes.length > 0 && (
        <ForceGraph2D
          ref={graphRef}
          graphData={data}
          backgroundColor="#fcfbf9" // 宣纸底色
          nodeRelSize={4}
          
          // 🎨 节点渲染（Obsidian 风格）
          nodeCanvasObject={(node: any, ctx, globalScale) => {
            const label = node.name;
            const fontSize = 12 / globalScale;
            ctx.font = `${fontSize}px Sans-Serif`;

                       // 默认其他人的节点：淡淡的墨灰色
                       let radius = 2;
                       let color = "#a1a1aa"; 
                       let alpha = 0.6;
           
                       // 根据身份调整样式
                       if (node.type === "self") {
                         radius = 6; color = "#0f766e"; alpha = 1; // 本人最亮（青绿色）
                       } else if (node.type === "up" || node.type === "down" || node.type === "root") {
                         radius = 4; color = "#3f3f46"; alpha = 0.9; // 上下级次亮（深墨灰）
                       }
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI, false);
            ctx.fillStyle = color;
            ctx.globalAlpha = alpha;
            ctx.fill();

            // 如果是本人，加上一圈光晕
            if (node.type === "self") {
              ctx.beginPath();
              ctx.arc(node.x, node.y, radius + 4, 0, 2 * Math.PI, false);
              ctx.fillStyle = "rgba(15, 118, 110, 0.2)"; // 改成青绿色的光晕
              ctx.fill();
            }

            // 如果缩放够大，显示文字
            if (globalScale > 1.5) {
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillStyle = "#aaaaaa";
              ctx.fillText(label, node.x, node.y + radius + 4);
            }
          }}
          
          // 🔗 连线渲染
          linkColor={(link: any) => (link.isMyFlow ? "rgba(15, 118, 110, 0.6)" : "rgba(0, 0, 0, 0.08)")}
          linkWidth={(link: any) => (link.isMyFlow ? 1.5 : 0.5)}
          
          // ✨ 传灯光效（只在我的上下级连线上出现流光）
          linkDirectionalParticles={(link: any) => (link.isMyFlow ? 4 : 0)}
          linkDirectionalParticleWidth={2}
          linkDirectionalParticleColor={() => "#d4af37"} // 改成暗金色
          linkDirectionalParticleSpeed={0.005}

          // 🖱️ 交互
          enableZoomInteraction={true}
          enablePanInteraction={true}
        />
      )}
    </div>
  );
}