import { useState, useRef } from 'react'
import content from './data/content.json'

const { business, nav, headerCta, hero, properties, story, photoBand, process, mentoring, faq, quiz, contact } = content

/*
  Quiz routing.

  A DEAL OUTRANKS A COACHING ANSWER. Someone who says they have a property to bring
  goes to the acquisition conversation no matter what they pick on question 2 — a
  seller who happens to also click "systems" out of curiosity is still a seller, and
  routing them into the mentoring pitch would lose the deal and waste their time.
*/
function quizResult(answers) {
  const hasDeal = answers.who === 'have-a-property' || answers.challenge === 'property-needs-work'

  if (hasDeal) {
    return {
      text: "Sounds like you have a property to talk about. That's the conversation I'd want to have first. Tell me roughly where it is and what shape it's in, and I'll give you a straight answer.",
      cta: 'Tell Me About the Property',
      prefix: 'About a property',
    }
  }
  if (answers.who === 'pm-company') {
    return {
      text: "You're building a management business. The mentoring is built for exactly that: the systems, the screening, the vendor network, in the order that actually works. Start with a free call.",
      cta: 'Book Your Free Consultation',
      prefix: 'About mentoring',
    }
  }
  if (answers.who === 'just-exploring') {
    return {
      text: "Starting from zero is fine. Plenty of people I work with did. A free call is the right first step, and there's no obligation attached to it.",
      cta: 'Book Your Free Consultation',
      prefix: 'About mentoring',
    }
  }
  return {
    text: "You've got a property or two and want a real plan for the next one. That's the core of what the mentoring is for. Start with a free call and we'll talk about where you are.",
    cta: 'Book Your Free Consultation',
    prefix: 'About mentoring',
  }
}

function labelFor(field, value) {
  const q = quiz.questions.find((x) => x.field === field)
  return q?.options.find((o) => o.value === value)?.label || ''
}

function Quiz({ onComplete }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({})

  const isResult = step >= quiz.questions.length
  const result = isResult ? quizResult(answers) : null

  function choose(field, value) {
    const next = { ...answers, [field]: value }
    setAnswers(next)
    if (step + 1 >= quiz.questions.length) {
      const r = quizResult(next)
      const summary = [
        `${r.prefix}:`,
        ...quiz.questions.map((q) => labelFor(q.field, next[q.field])).filter(Boolean),
      ].join(' / ')
      onComplete(summary)
    }
    setStep(step + 1)
  }

  return (
    <div className="quiz">
      <div className="quiz-progress">
        {isResult ? 'Your answer' : `Question ${step + 1} of ${quiz.questions.length}`}
      </div>

      {!isResult && (
        <div className="quiz-step">
          <p className="quiz-prompt">{quiz.questions[step].prompt}</p>
          {quiz.questions[step].options.map((o) => (
            <button
              key={o.value}
              type="button"
              className="quiz-option"
              onClick={() => choose(quiz.questions[step].field, o.value)}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}

      {isResult && (
        <div className="quiz-step">
          <p className="quiz-prompt">{quiz.resultPrompt}</p>
          <p className="quiz-result-text">{result.text}</p>
          <a href="#contact" className="btn solid">{result.cta}</a>
        </div>
      )}
    </div>
  )
}

function ContactForm({ quizSummary }) {
  const [status, setStatus] = useState('idle')
  const formRef = useRef(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus('sending')
    // Netlify Forms expects a urlencoded POST whose form-name matches the detection
    // stub in index.html. Posting to "/" keeps it on the same origin in every env.
    const data = new FormData(formRef.current)
    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(data).toString(),
      })
      setStatus(res.ok ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div className="form-success">
        <p className="quiz-prompt">{contact.successTitle}</p>
        <p>{contact.successBody}</p>
      </div>
    )
  }

  return (
    <form
      ref={formRef}
      name="contact"
      method="POST"
      data-netlify="true"
      data-netlify-honeypot="bot-field"
      onSubmit={handleSubmit}
    >
      <input type="hidden" name="form-name" value="contact" />
      {/* Honeypot: a real person never sees or fills this. Bots do. */}
      <p className="hp">
        <label>
          Leave this field empty
          <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      {/* Carries the quiz answers through with the message so Sylvester sees the
          context in the same email, instead of a second submission path. */}
      <input type="hidden" name="quiz-summary" value={quizSummary} />

      <label className="sr-only" htmlFor="f-name">{contact.namePlaceholder}</label>
      <input id="f-name" type="text" name="name" placeholder={contact.namePlaceholder} required />

      <label className="sr-only" htmlFor="f-email">{contact.emailPlaceholder}</label>
      <input id="f-email" type="email" name="email" placeholder={contact.emailPlaceholder} required />

      <label className="sr-only" htmlFor="f-phone">{contact.phonePlaceholder}</label>
      <input id="f-phone" type="tel" name="phone" placeholder={contact.phonePlaceholder} />

      <label className="sr-only" htmlFor="f-message">{contact.messagePlaceholder}</label>
      <textarea id="f-message" name="message" placeholder={contact.messagePlaceholder} required />

      <button type="submit" className="btn solid" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : contact.submitLabel}
      </button>

      {status === 'error' && <p className="form-error">{contact.errorBody}</p>}
    </form>
  )
}

export default function App() {
  const [quizSummary, setQuizSummary] = useState('')

  return (
    <>
      <header>
        <div className="header-inner">
          <div className="wordmark">{business.name}</div>
          <nav className="primary">
            {nav.map((n) => (
              <a key={n.href} href={n.href}>{n.label}</a>
            ))}
          </nav>
          <a href="#contact" className="btn header-cta">{headerCta}</a>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="kicker">{hero.kicker}</div>
              <h1>
                {hero.headline} <em>{hero.headlineEmphasis}</em>
              </h1>
              <p className="lede">{hero.body}</p>
              <div className="hero-actions">
                <a href="#contact" className="btn solid">{hero.primaryCta}</a>
                <a href="#mentoring" className="btn outline">{hero.secondaryCta}</a>
              </div>
            </div>
            <div className="hero-photo">
              <img src={hero.image} alt={hero.imageAlt} width="1200" height="800" />
            </div>
          </div>
        </section>

        <section id="properties" className="surface">
          <div className="wrap">
            <div className="num-label">{properties.label}</div>
            <h2 className="section-title wide">{properties.title}</h2>
            <p className="section-lede">{properties.lede}</p>
            <div className="criteria">
              {properties.criteria.map((c) => (
                <div className="criteria-item" key={c}>
                  <span className="tick" aria-hidden="true">—</span>
                  <p>{c}</p>
                </div>
              ))}
            </div>
            <p className="stance">
              {properties.stance} <em>{properties.stanceEmphasis}</em>{properties.stanceTail}
            </p>
            {/* Required by compliance §5. Appears here and again at contact. */}
            <p className="disclaimer">{business.disclaimer}</p>
          </div>
        </section>

        <section id="story" className="tight">
          <div className="wrap story-grid">
            <div>
              <div className="num-label">{story.label}</div>
              <h2 className="section-title">{story.title}</h2>
            </div>
            <div>
              <blockquote className="pullquote">
                {story.quote}
                <span className="quote-attrib">{story.attribution}</span>
              </blockquote>
            </div>
          </div>
        </section>

        <div className="photo-band">
          <img src={photoBand.image} alt={photoBand.imageAlt} width="1600" height="900" />
          <div className="band-caption">
            <div className="wrap"><p>{photoBand.caption}</p></div>
          </div>
        </div>

        <section id="process">
          <div className="wrap">
            <div className="num-label">{process.label}</div>
            <h2 className="section-title wide">{process.title}</h2>
            <p className="section-lede">{process.lede}</p>
            <div className="process-list">
              {process.steps.map((s) => (
                <div className="process-row" key={s.number}>
                  <span className="step-word" aria-hidden="true">{s.number}</span>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="mentoring" className="surface">
          <div className="wrap">
            <div className="num-label">{mentoring.label}</div>
            <h2 className="section-title wide">{mentoring.title}</h2>
            <p className="section-lede">{mentoring.lede}</p>
            <div className="paths">
              {mentoring.paths.map((p) => (
                <div className="path" key={p.index}>
                  <div className="path-idx">{p.index}</div>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                  <div className="path-cta"><a href="#contact" className="btn">{p.cta}</a></div>
                </div>
              ))}
            </div>
            <div className="offer-list">
              {mentoring.offer.map((o) => (
                <div className="offer-row" key={o.word}>
                  <span className="step-word">{o.word}</span>
                  <p>{o.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="faq">
          <div className="wrap-narrow">
            <div className="num-label">{faq.label}</div>
            <h2 className="section-title wide">{faq.title}</h2>
            <div className="faq-list">
              {faq.items.map((f) => (
                <div className="faq-item" key={f.q}>
                  <h3>{f.q}</h3>
                  <p>{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="quiz" className="surface tight">
          <div className="wrap">
            <div className="num-label">{quiz.label}</div>
            <h2 className="section-title wide">{quiz.title}</h2>
            <Quiz onComplete={setQuizSummary} />
          </div>
        </section>

        <section id="contact">
          <div className="wrap">
            <div className="num-label">{contact.label}</div>
            <h2 className="section-title wide">{contact.title}</h2>
            <div className="contact-grid">
              <div className="contact-info">
                <span className="label">{contact.basedInLabel}</span>
                <span className="value">{contact.basedInValue}</span>
                <span className="label">{contact.servingLabel}</span>
                <span className="value">{business.serviceArea}</span>
                <p className="contact-note">{contact.note}</p>
                <p className="disclaimer">{business.disclaimer}</p>
              </div>
              <ContactForm quizSummary={quizSummary} />
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <span>{business.name} · {business.city}, Ohio</span>
          <span>&copy; {business.legalName}</span>
          <span className="credits">{business.photoCredit}</span>
        </div>
      </footer>
    </>
  )
}
