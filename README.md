# ExhibitVoice

ExhibitVoice is a self-guided audio tour studio for small museums, independent galleries, historical societies, and historic sites. Curators turn exhibit notes into accessible, narrated tours. Visitors listen on their own phones in a browser, without installing an app or borrowing a headset.

This repository is a public product prototype. It uses plain HTML, CSS, and classic JavaScript. There is no build step, backend, API key, or payment flow.

![ExhibitVoice studio overview with labeled sample data](docs/screenshot.png)

Live demo:

- Landing page: https://shelly6243346.github.io/exhibitvoice/
- Studio: https://shelly6243346.github.io/exhibitvoice/app/

## Pain point

Small cultural sites often have the stories and not the delivery system. A short wall label cannot carry a full spoken interpretation. Shared headsets need charging, cleaning, and a staffed checkout. Many visitors already carry a phone, and some visitors need a transcript or a visual description as well as audio. ExhibitVoice is built around that gap: curator-approved notes, a readable script, and a browser player a visitor can open at the case.

## Target users

- Curators and educators at small museums who write exhibit notes and need a tour they can edit
- Independent galleries that want a self-guided visit without a custom native app
- Historical societies and historic-site staff who lead occasional tours and need a repeatable route
- Visitors who prefer to listen or read on their own phone, including people who need larger text or a transcript

The studio in this prototype opens on **Millbrook County Historical Museum**, a fictional sample museum. Sample exhibits, sample tours, sample feedback, and sample activity are labeled as sample data.

## Why it's fundable now

The business model is a hypothesis: a recurring subscription for small cultural institutions. That model is not proven traction. The timing case below uses only the linked sources.

Open voice tools are moving quickly. On January 1, 2027, Hugging Face [speech-to-speech](https://github.com/huggingface/speech-to-speech), described as “Build voice agents with open-source models,” was on [GitHub Trending daily](https://github.com/trending?since=daily) with 225 stars that day. The same day, OpenBMB [VoxCPM](https://github.com/OpenBMB/VoxCPM) (VoxCPM2, multilingual text-to-speech) was on [GitHub Trending weekly](https://github.com/trending?since=weekly) with 2,554 stars that week. [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) is Apache-2.0 licensed and supports 30 languages.

Cultural institutions are also putting voice commentary in front of visitors. On December 30, 2026, the Korea Heritage Service launched a pilot AI heritage commentary service at Gyeongbokgung, reported on December 31, 2026. The service was developed to address the time and staffing constraints of conventional on-site commentary. Visitors scan QR codes and can choose general, children, or expert commentary. It is planned to expand to the four grand palaces and Jongmyo Shrine in April 2027. Source: [The Herald Business](https://biz.heraldcorp.com/article/10985009).

USC Viterbi alumni launched Clio AI, where museum visitors scan an artwork’s QR code, choose a language, and discuss the object. The article notes that recognizing an artwork is not the same as understanding it, which supports grounding narration in curator-approved content. Source: [Technology.org, December 27, 2026](https://www.technology.org/2026/12/27/clio-ai-museum-guide-artifact/).

Y Combinator’s [Launch YC](https://www.ycombinator.com/launches) recently listed Realtime Harness by [HarnessRouter](https://www.ycombinator.com/companies/harnessrouter), which adds voice to existing agents.

Museum audio guide accessibility guidance emphasizes transcripts, audio descriptions, and language checks. Source: [Locatify museum audio guide accessibility checklist](https://locatify.com/museum-audio-guide-accessibility-checklist/).

ExhibitVoice’s prototype follows that grounding rule. Script drafts are assembled locally from the curator’s own notes. Visitor questions retrieve sentences from approved exhibit content and say when the notes do not cover the question. This prototype does not call a connected AI model and does not translate.

## How to run

No install is required.

1. Clone or download this repository.
2. Open `index.html` in a browser, or open `app/index.html` to go straight to the studio.
3. The same files work from a local double-click (`file://`) and from GitHub Pages.

You can also serve the folder with any static server, for example:

```bash
python3 -m http.server 8765
```

Then visit `http://127.0.0.1:8765/` and `http://127.0.0.1:8765/app/`.

What to try:

- Join the waitlist on the landing page. The signup is stored only in this browser.
- In the studio, search or edit an exhibit, draft a script, and preview a tour.
- Play narration if the browser supports the Web Speech API. If it does not, read the transcript.
- Print placards from the Placards view. Stop codes always appear. A real QR code is drawn when the page is served over http or https.
- Export or import JSON, or reset to the labeled sample data, from Settings.

Prices on the landing page are hypothetical and illustrative. This prototype does not take payments.

## Next steps

- Add staff accounts and hosted storage so a museum can publish a tour without relying on one browser.
- Record or synthesize approved narration while keeping the transcript tied to the final audio.
- Offer additional languages only after a curator can review each translation.
- Test placards, transcripts, and visual descriptions with visitors, including people who use screen readers or larger text.
- Keep visitor answers grounded in curator-approved content as the collection grows.

A hosted service would publish complete Privacy and Terms pages before launch. The current `privacy.html` and `terms.html` pages are placeholders.
