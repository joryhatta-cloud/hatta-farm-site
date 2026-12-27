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
    <main dir="rtl" className="min-h-screen bg-stone-50 p-6 text-stone-900">
      <section className="mx-auto max-w-6xl space-y-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold">مزارع وبيوت عطلات حتا</h1>
          <p className="text-sm text-stone-600">Jory Hatta — www.hattafarm.com</p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {properties.map((name) => (
            <div key={name} className="rounded-xl border bg-white p-4 shadow-sm">
              <p className="font-semibold">{name}</p>
              <Link
                href="/bookings"
                className="mt-3 inline-flex items-center gap-1 text-sm text-emerald-700"
              >
                <span>تفاصيل وحجز</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
