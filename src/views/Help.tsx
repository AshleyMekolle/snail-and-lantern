"use client";
import { Scene } from "@/components/art/emblems";
import { Autosave } from "@/components/Autosave";
import { Head, Page, RuleVine, Waiting } from "@/components/Bits";
import { getSettings, saveSettings, useSettings, useStatus } from "@/lib/db";

const lines: [string, string, string, string?][] = [
  ["United Kingdom and Ireland", "Samaritans, any time, free", "116 123", "https://www.samaritans.org"], ["United States", "988 Lifeline, call or text, any time", "988", "https://988lifeline.org"], ["Canada", "9-8-8 Suicide Crisis Helpline, call or text", "988", "https://988.ca"], ["Australia", "Lifeline, any time", "13 11 14", "https://www.lifeline.org.au"],
];
export function Help() {
  const { community } = useSettings(), status = useStatus();
  return (
    <Page>
      <Head title="Help and company" art={<Scene id="help" />}>This app can’t sit with you. Here is how to find people who can.</Head>
      <section className="border-l-[3px] border-berry pl-4 sm:pl-6">
        <h2>If tonight is bad</h2>
        <div className="reading mt-2"><p>If you’re in danger, or think that you might hurt yourself, ring your emergency number now, or go to the nearest hospital. If you can’t do that by yourself, ring anybody, and say, “I’m not safe. Can you stay on the phone?”</p></div>
        <ul className="toc mt-4">{lines.map(([where, who, num, url]) => <li key={where} className="py-3"><p className="rubric">{where}</p><p><a href={`tel:${num.replace(/\s/g, "")}`} className="font-label text-[1.5rem] font-bold">{num}</a></p><p className="label">{who}. <a href={url} target="_blank" rel="noopener noreferrer">Website</a></p></li>)}</ul>
        <p className="mt-3">Anywhere else: <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer">findahelpline.com</a> lists free lines by country. Numbers do change, so if one doesn’t work, try that.</p>
        <p className="mt-4">You won’t be wasting their time. You don’t need to be sure that it’s serious enough. Being a Christian doesn’t mean that you ought to be able to manage without a doctor, either; depression and anxiety are illnesses, and there are treatments.</p>
      </section>
      <section className="mt-10"><h2>If someone is hurting you</h2>
        <div className="reading mt-2"><p>It isn’t your fault, and God doesn’t require you to stay. No verse about marriage, or forgiveness, or respecting leaders means that you must put up with being harmed. If it was done by somebody in a church, tell the police or a service outside that church, and not only the church.</p></div>
        <ul className="mt-3 space-y-1"><li>England: National Domestic Abuse Helpline, free, any time, <a href="tel:08082000247">0808 2000 247</a>, <a href="https://www.nationaldahelpline.org.uk" target="_blank" rel="noopener noreferrer">website</a></li><li>United States: <a href="https://www.thehotline.org" target="_blank" rel="noopener noreferrer">thehotline.org</a>, the National Domestic Violence Hotline</li><li>Elsewhere: <a href="https://nomoredirectory.org" target="_blank" rel="noopener noreferrer">the NO MORE directory</a> lists services by country</li></ul>
        <p className="label mt-3 text-faded">If somebody checks your phone, you may want to look these up on another one.</p></section>
      <RuleVine />
      <section><h2>Looking for a church</h2>
        <div className="reading mt-2"><p>You don’t need to have sorted out what you believe. Most congregations have people in them who haven’t. Go and see two or three, and give each a few weeks, since the first Sunday is always strange.</p><p>It’s a good sign if you can ask a question without the room going cold; if there are people of different ages and incomes who seem to know each other; if you can find out who’s in charge, and who they answer to, and where the money goes; and if they talk about Jesus more than about themselves.</p><p>Leave if you’re told not to see your family or your doctor; if one person can’t be disagreed with; if giving money is linked to being blessed; or if you’re asked to keep something quiet.</p><p>If you can’t face a service yet, try the thing on a weekday: the food bank, the choir, or the soup lunch. You’ll find out more about a church from its kitchen.</p></div></section>
      <section className="mt-9"><h2>One person</h2>
        <div className="reading mt-2 mb-4"><p>You might start with one. Pick somebody who’s kind, who can keep a confidence, and who isn’t impressed by you. You could say: “I’m trying to work out what I believe. Could I buy you a coffee once a month and talk about it?” Hardly anyone says no to that.</p></div>
        {status === "loading" ? <Waiting /> : <><Autosave label="Who could it be?" value={community.person} onSave={(person) => void saveSettings({ community: { ...getSettings().community, person } })} rows={2} /><Autosave label="A church to try, and when" value={community.church} onSave={(church) => void saveSettings({ community: { ...getSettings().community, church } })} rows={2} /></>}</section>
    </Page>
  );
}
