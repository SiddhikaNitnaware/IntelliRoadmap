"use client";

import { useState, useEffect, useRef } from "react";
import RoadmapNode from "../components/roadmap";


import { skills } from "../utlis/skillRegistry";

export default function Home() {
  const [skillInput, setSkillInput] = useState("");
  const [roadmap, setRoadmap] = useState<any>(null);
  const [showDropdown, setShowDropdown] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  const filteredSkills = skills.filter((skill) =>
    skill.name.toLowerCase().includes(skillInput.toLowerCase())
  );

  const handleSelect = (skill: any) => {
    setSkillInput(skill.name);
    setRoadmap(skill.data);
    setShowDropdown(false); // close dropdown
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const generateWithAI = async (skill: string) => {
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ skill }),
      });

      if (!res.ok) {
        alert("AI generation failed");
        return;
      }

      const data = await res.json();
      setRoadmap(data);
    } catch {
      alert("Error generating roadmap");
    }
  };

  return (
    <main className="min-h-screen bg-slate-900 text-white p-10">
      <h1 className="text-3xl font-bold mb-6">
        IntelliRoadmap AI
      </h1>

      <div ref={containerRef} className="relative w-72 mb-6">
        <input
          type="text"
          placeholder="Search skill..."
          value={skillInput}
          onChange={(e) => {
            setSkillInput(e.target.value);
            setShowDropdown(true);
          }}
          className="w-full px-4 py-2 rounded bg-slate-800 border border-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        {showDropdown && skillInput && filteredSkills.length > 0 && (
  <div className="absolute w-full bg-slate-800 border border-slate-600 mt-1 rounded shadow-lg z-10 fade-in-dropdown">
    {filteredSkills.map((skill) => (
      <div
        key={skill.key}
        onClick={() => handleSelect(skill)}
        className="px-4 py-2 hover:bg-indigo-600 cursor-pointer transition-colors"
      >
        {skill.name}
      </div>
    ))}
  </div>
)}

{showDropdown && skillInput && filteredSkills.length === 0 && (
  <div className="absolute w-full bg-slate-800 border border-slate-600 mt-1 rounded shadow-lg z-10 fade-in-dropdown px-4 py-2">
    <div
      onClick={() => {
        setShowDropdown(false);
        generateWithAI(skillInput);
      }}
      className="cursor-pointer hover:text-indigo-400"
    >
      Generate "{skillInput}" with AI
    </div>
  </div>
)}
      </div>

      {roadmap && <RoadmapNode node={roadmap} />}
    </main>
  );
}