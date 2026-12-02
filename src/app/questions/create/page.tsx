import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { QuestionForm } from "@/components/questions/QuestionForm";

export default function CreateQuestionPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
        <h1 className="mb-8 text-4xl font-extrabold">Add a question</h1>
        <QuestionForm mode="create" />
      </main>
      <Footer />
    </div>
  );
}
