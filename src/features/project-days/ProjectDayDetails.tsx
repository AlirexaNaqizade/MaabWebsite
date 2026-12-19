import type { ReactNode } from 'react'
import { useReportImageUrl } from '@/shared/api/useReportImageUrl'
import { Icon } from '@/shared/components/Icon'
import { weatherOptions } from '@/shared/project-day'
import type { ImageRef } from '@/shared/project-day/model/ImageRef'
import type { ProjectDayWithDetails } from './projectDaysApi'

const numbers = new Intl.NumberFormat('fa-IR')
const clock = new Intl.DateTimeFormat('fa-IR', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Tehran',
})
const taskStatuses = ['در حال اجرا', 'برنامه‌ریزی شده', 'متوقف', 'تکمیل شده']
const assetStatuses = ['فعال', 'غیرفعال', 'خراب']
const unrecorded = 'ثبت نشده'

function formatTime(value: string | null) {
  const time = value ? Date.parse(value) : NaN
  return Number.isFinite(time) ? clock.format(time) : unrecorded
}

function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainder = seconds % 60
  return [
    hours && `${numbers.format(hours)} ساعت`,
    minutes && `${numbers.format(minutes)} دقیقه`,
    remainder && `${numbers.format(remainder)} ثانیه`,
  ].filter(Boolean).join(' و ') || '۰ دقیقه'
}

function Fields({ values }: { values: [string, ReactNode][] }) {
  return (
    <dl className="project-day-fields">
      {values.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value || unrecorded}</dd>
        </div>
      ))}
    </dl>
  )
}

function ReportPhoto({ src, caption, index }: { src: string; caption: string | null; index: number }) {
  const url = useReportImageUrl(src)
  return (
    <a href={url} target="_blank" rel="noreferrer" aria-label={caption || `مشاهده تصویر ${numbers.format(index + 1)}`}>
      <img src={url} loading="lazy" alt={caption ?? ''} />
    </a>
  )
}

function Photos({ images }: { images: (ImageRef | null)[] | null }) {
  const photos = (images ?? []).flatMap((image) => {
    const url = image?.url.trim() && URL.parse(image.url, window.location.origin)
    return image && url && ['http:', 'https:'].includes(url.protocol)
      ? [{ url: url.href, caption: image.caption }]
      : []
  })
  if (photos.length === 0) return null

  return (
    <ul className="project-day-photos" aria-label="تصاویر">
      {photos.map(({ url, caption }, index) => (
        <li key={`${url}-${index}`}>
          <ReportPhoto src={url} caption={caption} index={index} />
        </li>
      ))}
    </ul>
  )
}

function RecordSection<T extends { id: string | null }>({
  title, icon, records, renderRecord,
}: {
  title: string
  icon: Parameters<typeof Icon>[0]['name']
  records: T[]
  renderRecord: (record: T) => ReactNode
}) {
  return (
    <section className="project-day-section">
      <h3><Icon name={icon} />{title} <span>{numbers.format(records.length)}</span></h3>
      {records.length === 0 ? <p>موردی برای این روز ثبت نشده است.</p> : (
        <ul className="project-day-records">
          {records.map((record, index) => (
            <li key={record.id ?? index}>{renderRecord(record)}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

function renderAsset(asset: ProjectDayWithDetails['machines'][number]) {
  return (
    <>
      <h4 dir="auto">{asset.name || 'بدون نام'}</h4>
      <Fields values={[
        ['اپراتور', asset.operatorName],
        ['وضعیت', assetStatuses[asset.status]],
        ['مدت کارکرد', formatDuration(asset.workDurationInSecond)],
        ['محل فعالیت', asset.location],
      ]} />
      {asset.description && <p dir="auto">{asset.description}</p>}
      <Photos images={asset.images} />
    </>
  )
}

export function ProjectDayDetails({ day }: { day: ProjectDayWithDetails }) {
  const { weathersData, materials, events, requests } = day.projectDay

  return (
    <div className="project-day-sections">
      <section className="project-day-section">
        <h3><Icon name="sunny" />آب‌وهوا</h3>
        {weathersData ? (
          <Fields values={[
            ['وضعیت هوا', weatherOptions.find(option => option.value === weathersData.weather)?.label],
            ['دما', `${numbers.format(weathersData.temperature)} درجهٔ سانتی‌گراد`],
            ['سرعت باد', `${numbers.format(weathersData.windSpeed)} کیلومتر بر ساعت`],
          ]} />
        ) : <p>وضعیت آب‌وهوا ثبت نشده است.</p>}
      </section>
      <RecordSection title="فعالیت‌ها" icon="document" records={day.tasks} renderRecord={(task) => (
        <>
          <h4 dir="auto">{task.description || 'فعالیت بدون شرح'}</h4>
          <Fields values={[
            ['کد فعالیت', task.code],
            ['وضعیت', taskStatuses[task.status]],
            ['پیشرفت', `${numbers.format(task.progress)}٪`],
          ]} />
          <Photos images={task.images} />
        </>
      )} />
      <RecordSection title="نیروی انسانی" icon="people" records={day.workers} renderRecord={(worker) => {
        const isPresent = worker.isPresent ?? (worker.enterDates || worker.exitDates ? true : undefined)
        return (
          <>
            <h4 dir="auto">{[worker.name, worker.familyName].filter(Boolean).join(' ') || 'بدون نام'}</h4>
            <Fields values={[
              ['کد کارکن', worker.code],
              ['حضور', isPresent === undefined ? unrecorded : isPresent ? 'حاضر' : 'غایب'],
              ['ساعت ورود', formatTime(worker.enterDates)],
              ['ساعت خروج', formatTime(worker.exitDates)],
            ]} />
          </>
        )
      }} />
      <RecordSection title="ماشین‌آلات" icon="truck" records={day.machines} renderRecord={renderAsset} />
      <RecordSection title="تجهیزات" icon="wrench" records={day.equipments} renderRecord={renderAsset} />
      {materials.length > 0 && (
        <RecordSection title="مصالح" icon="package" records={materials} renderRecord={(material) => (
          <>
            <h4 dir="auto">{material.type || 'مصالح'}</h4>
            <Fields values={[['محل', material.location]]} />
            <Photos images={material.images} />
          </>
        )} />
      )}
      {events.length > 0 && (
        <RecordSection title="رویدادها" icon="calendar" records={events} renderRecord={(event) => (
          <>
            <h4 dir="auto">{event.type || 'رویداد'}</h4>
            <Fields values={[
              ['ساعت', formatTime(event.time)],
              ['وضعیت', event.status],
              ['سطح اهمیت', numbers.format(event.importanceLevel)],
            ]} />
            {event.description && <p dir="auto">{event.description}</p>}
          </>
        )} />
      )}
      {requests.length > 0 && (
        <RecordSection title="درخواست‌ها" icon="document" records={requests} renderRecord={(request) => (
          <>
            <h4 dir="auto">{request.type || 'درخواست'}</h4>
            {request.description && <p dir="auto">{request.description}</p>}
          </>
        )} />
      )}
    </div>
  )
}
