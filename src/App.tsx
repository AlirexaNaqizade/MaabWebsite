import { useState } from 'react'

const icons = {
  calendar: 'M6 3v4m12-4v4M3 10h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
  location: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  sunny: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1m-2 6a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
  cloudy: 'M6 18a4 4 0 1 1 0-8 6 6 0 0 1 11-2 5 5 0 0 1 2 10H6Z',
  rainy: 'M6 16a4 4 0 1 1 0-8 6 6 0 0 1 11-2 5 5 0 0 1 2 10H6Zm2 3-1 2m5-2-1 2m5-2-1 2',
}

const weatherOptions = [
  { value: 'sunny', label: 'آفتابی' },
  { value: 'cloudy', label: 'ابری' },
  { value: 'rainy', label: 'بارانی' },
] as const

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg className="form-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  )
}

export default function App() {
  const [submitted, setSubmitted] = useState(false)

  return (
    <main className="project-page">
      <h1>معرفی پروژه</h1>
      <form className="project-form" onChange={() => setSubmitted(false)} onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
      }}>
        <div className="project-card">
          <dl>
            <dt>نام پروژه</dt>
            <dd>پروژه ساخت مجتمع اداری آفتاب</dd>
          </dl>
          <span className="project-icon" aria-hidden="true" />
        </div>
        <div className="project-card">
          <dl>
            <dt>زمان</dt>
            <dd>۰۹:۳۰ <span className="time-divider">|</span> ۱۴۰۳/۰۲/۲۴</dd>
          </dl>
          <Icon name="calendar" />
        </div>
        <label className="input-card">
          <span>
            موقعیت پروژه <span className="required" aria-hidden="true">*</span>
            <input name="location" placeholder="موقعیت پروژه را وارد کنید" required />
          </span>
          <Icon name="location" />
        </label>

        <section className="weather-card" aria-labelledby="weather-heading">
          <h2 id="weather-heading"><Icon name="cloudy" /> شرایط آب و هوا</h2>
          <div className="weather-columns">
            <fieldset>
              <legend>وضعیت هوا</legend>
              {weatherOptions.map(({ value, label }) => (
                <label className="weather-option" key={value}>
                  <Icon name={value} />
                  <span>{label}</span>
                  <input type="radio" name="weather" value={value} defaultChecked={value === 'sunny'} />
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend>اطلاعات هوا</legend>
              <label className="input-card">
                <span>
                  دمای هوا <span className="required" aria-hidden="true">*</span>
                  <input type="number" step="any" name="temperature" placeholder="مثال: ۲۵" required />
                </span>
                <span dir="ltr">°C</span>
              </label>
              <label className="input-card">
                <span>
                  سرعت باد <span className="required" aria-hidden="true">*</span>
                  <input type="number" min="0" step="any" name="windSpeed" placeholder="مثال: ۱۵" required />
                </span>
                <span dir="ltr">km/h</span>
              </label>
            </fieldset>
          </div>
        </section>
        <button className="next-button" type="submit">مرحله بعد</button>
        {submitted && <p className="form-status" role="status">اطلاعات آماده است.</p>}
      </form>
    </main>
  )
}
