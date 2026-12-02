"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { QuestionForm } from "@/components/questions/QuestionForm";
import type { QuestionDTO } from "@/lib/types";

function EditQuestionContent() {
  const params = useParams<{ id: string }>();
  const [question, setQuestion] = useState<QuestionDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/questions/${params.id}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Question not found");
        } else {
          setQuestion(data.question);
        }
      } catch {
        setError("Failed to load question");
      } finally {
        setLoading(false);
      }
    }
    if (params.id) load();
  }, [params.id]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
        <h1 className="mb-8 text-4xl font-extrabold">Edit question</h1>

        {loading && <div className="panel h-64 animate-pulse" />}

        {error && (
          <p
            role="alert"
            className="rounded-[14px] border-[2.5px] border-flag bg-[#ffe3e6] p-5 font-semibold text-flag"
          >
            {error}
          </p>
        )}

        {!loading && question && (
          <QuestionForm mode="edit" initialData={question} />
        )}
      </main>
      <Footer />
    </div>
  );
}

export default function EditQuestionPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-ink/20 border-t-ink" />
        </div>
      }
    >
      <EditQuestionContent />
    </Suspense>
  );
}
