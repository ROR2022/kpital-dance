'use client'

import Image from 'next/image'
import { SectionHeading } from '@/components/layout/section-heading'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ClassEnrollmentForm } from './class-enrollment-form'

const WEEKDAY_LABELS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

const fallbackImageByName: Record<string, string> = {
  salsa: '/images/disc-salsa.png',
  bachata: '/images/disc-bachata.png',
  'ritmos latinos': '/images/disc-ritmos.png',
  vals: '/images/disc-vals.png',
}

interface DisciplineItem {
  id: string
  name: string
  description: string | null
}

interface ScheduleItem {
  id: string
  weekday: number
  start_time: string
  end_time: string
  discipline_id: string | null
  venues: { name: string } | null
}

interface ClassesSectionProps {
  disciplines: DisciplineItem[]
  schedule: ScheduleItem[]
}

export function ClassesSection({ disciplines, schedule }: ClassesSectionProps) {
  const disciplinesById = new Map(disciplines.map((discipline) => [discipline.id, discipline]))

  return (
    <>
      <section aria-labelledby="disciplinas-title" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <SectionHeading
          id="disciplinas-title"
          eyebrow="Disciplinas"
          title="Encuentra tu ritmo"
          description="Grupos reducidos, técnica clara y un ambiente para aprender desde cero o perfeccionar tu estilo."
        />
        <ul className="mt-16 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {disciplines.map((discipline) => (
            <li key={discipline.id}>
              <article className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card">
                <div className="relative aspect-4/3 overflow-hidden">
                  <Image
                    src={fallbackImageByName[discipline.name.toLowerCase()] ?? '/images/disc-salsa.png'}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 300px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-3 p-6">
                  <h3 className="font-serif text-2xl">{discipline.name}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {discipline.description}
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </section>

      <section
        id="horarios"
        aria-labelledby="horarios-title"
        className="scroll-mt-20 border-y border-border bg-card"
      >
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              id="horarios-title"
              align="start"
              eyebrow="Horarios"
              title="Clases de la semana"
            />
            <Dialog>
              <DialogTrigger render={<Button size="lg" />}>Inscríbete</DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Inscripción a clases</DialogTitle>
                  <DialogDescription>
                    Déjanos tus datos y te confirmamos tu lugar por WhatsApp.
                  </DialogDescription>
                </DialogHeader>
                <ClassEnrollmentForm disciplines={disciplines} />
              </DialogContent>
            </Dialog>
          </div>

          <div className="mt-12 overflow-x-auto rounded-lg border border-border bg-background">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <caption className="sr-only">Horarios semanales de clases</caption>
              <thead className="border-b border-border text-xs tracking-widest text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-6 py-4 font-medium">Día</th>
                  <th scope="col" className="px-6 py-4 font-medium">Hora</th>
                  <th scope="col" className="px-6 py-4 font-medium">Disciplina</th>
                  <th scope="col" className="px-6 py-4 font-medium">Sede</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((session) => (
                  <tr key={session.id} className="border-b border-border last:border-b-0">
                    <td className="px-6 py-4 font-medium">{WEEKDAY_LABELS[session.weekday]}</td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {session.start_time.slice(0, 5)} – {session.end_time.slice(0, 5)}
                    </td>
                    <td className="px-6 py-4">
                      {session.discipline_id ? disciplinesById.get(session.discipline_id)?.name : ''}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{session.venues?.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  )
}
