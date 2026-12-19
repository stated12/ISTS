import { PageHeader, Section, Button } from "@/components/ui";
export const metadata = { title: "Write for us", description: "Contribute an article on security, technology and policy to ISTS Institute." };
export default function WriteForUs() {
  return (<><PageHeader eyebrow="Articles" title="Write for us" lead="We publish clear, well-sourced writing on security, technology and policy, from researchers, students and practitioners." />
    <Section tone="white"><div className="prose-ists">
      <h2>How it works</h2><ol className="list-decimal pl-5"><li>Send a short pitch.</li><li>If it fits, we invite you. You receive an email and set a password.</li><li>Write in our editor, with pictures and links. Save as a draft and submit when ready.</li><li>Our editors review it, may ask for changes, and publish it with your name and bio.</li></ol>
      <h2>Guidelines</h2><ul><li>Original work, 700 to 2,500 words. Cite your sources with links.</li><li>Public information only. No classified, confidential or export-controlled material, and no operational or weapon-design detail.</li><li>Disclose any conflict of interest. Pictures must be yours or licensed for reuse.</li><li>You keep authorship. By publishing with us you allow us to display the article on this site.</li></ul>
      <p className="mt-6"><Button href="/collaborate/article-pitch">Pitch an article</Button></p></div></Section></>);
}
