import { PageHeader, Section, Card, Notice, Button } from "@/components/ui";
export const metadata = { title: "हिन्दी में परिचय", description: "आईएसटीएस इंस्टीट्यूट का संक्षिप्त परिचय हिन्दी में।", alternates: { languages: { hi: "/hi" } } };
export default function Hindi() {
  const pts = [["अनुसंधान", "रक्षा, आंतरिक सुरक्षा और दोहरे उपयोग वाली प्रौद्योगिकियों पर साक्ष्य-आधारित विश्लेषण।", "/research"], ["प्रौद्योगिकी वेधशाला", "उभरती प्रौद्योगिकियों के सार्वजनिक स्रोतों पर आधारित परिचय। परिपक्वता का स्वतंत्र आकलन अभी नहीं हुआ है।", "/observatory"], ["सहयोग", "विश्वविद्यालय, स्टार्टअप और शोधकर्ता हमारे साथ जुड़ सकते हैं।", "/collaborate"], ["सहयोग दें", "सदस्यता या दान के माध्यम से स्वतंत्र शोध का समर्थन करें।", "/support"]];
  return (<div lang="hi"><PageHeader eyebrow="हिन्दी" title="भारत सामरिक प्रौद्योगिकी एवं सुरक्षा संस्थान" lead="एक स्वतंत्र, शोध-आधारित भारतीय पहल जो भविष्य की रक्षा, आंतरिक सुरक्षा और राष्ट्रीय समुत्थानशीलता को आकार देने वाली प्रौद्योगिकियों और नीतियों का अध्ययन करती है।" />
    <Section tone="white"><div className="mx-auto max-w-3xl space-y-6">
      <Notice tone="warn">यह संस्थान सरकारी एजेंसी, नियामक, प्रमाणन निकाय या आपातकालीन सेवा नहीं है। यह किसी सरकारी मान्यता या समर्थन का दावा नहीं करता। संस्थान का नाम अभी कार्यकारी नाम है।</Notice>
      <div className="grid gap-4 sm:grid-cols-2">{pts.map(([t, d, h]) => <Card key={h} href={h}><h2 className="text-lg">{t}</h2><p className="mt-2 text-sm text-slate">{d}</p></Card>)}</div>
      <p className="text-sm text-slate">विस्तृत सामग्री अभी अंग्रेज़ी में है। अन्य भारतीय भाषाओं में अनुवाद योग्य अनुवादकों की समीक्षा के बाद ही जोड़े जाएंगे।</p>
      <Button href="/newsletter" variant="ghost">न्यूज़लेटर</Button>
    </div></Section></div>);
}
