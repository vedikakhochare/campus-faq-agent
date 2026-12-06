import { documents } from "@/lib/faq";
import { Chat } from "./chat";

const departments = [...new Map(documents.map((document) => [document.department, document])).keys()];

export default function HomePage() {
  return (
    <main className="app">
      <aside className="panel">
        <div className="mark">C</div>
        <h1>Campus Desk</h1>
        <p className="lede">A help desk that stays inside the department documents.</p>
        <ul className="dept-list">
          {departments.map((department) => (
            <li key={department}>
              {department}
              <span>
                {documents
                  .filter((document) => document.department === department)
                  .map((document) => document.title)
                  .join(" · ")}
              </span>
            </li>
          ))}
        </ul>
        <p className="note">If a fact is not in those documents, the reply is “I don’t know”.</p>
      </aside>
      <Chat />
    </main>
  );
}
