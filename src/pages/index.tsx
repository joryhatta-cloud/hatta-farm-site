import React from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

export default function HomePage() {
  const properties = [
    "Crystal Villa",
    "Jory Farmhouse",
    "Villa Noor Farm",
    "Rose Chalet",
    "Reem Villa",
    "Jasmine Chalet",
    "Mamora Farmhouse",
    "Sama Chalet",
  ];

  return (
    <main dir="rtl" className="min-h-screen bg-[#0f1f18] text-white">
      <section className="mx-auto max-w-6xl px-6 py-16 space-y-10">
        <div className="space-y-3">
          <p className="text-sm text-emerald-300">By: Jory Hatta</p>
          <h1 className="text-4xl font-bold">بيوت عطلات حتا هوليداي هوم</h1>
          <p className="text-white/80">
            مزارع وشاليهات وفلل خاصة في حتا — للحجز المباشر والتواصل عبر واتساب أو المكتب.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid
