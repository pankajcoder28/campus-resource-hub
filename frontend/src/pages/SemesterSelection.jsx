import { ArrowRight, BookOpen, GraduationCap } from 'lucide-react'
import { useLayoutEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'

const semesters = Array.from({ length: 8 }, (_, index) => ({
  number: index + 1,
  year: Math.floor(index / 2) + 1,
}))

const courseNames = {
  bca: 'BCA',
  'bsc-cs': 'B.Sc. Computer Science',
}

export default function SemesterSelection() {
  const { pathname } = useLocation()
  const { courseId, semesterNumber } = useParams()
  const courseName = courseNames[courseId] ?? courseId.replaceAll('-', ' ')
  const selectedSemester = Number(semesterNumber)

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <main className="min-h-screen bg-slate-50">
      

      <section className="mx-auto max-w-7xl px-6 py-14 sm:py-18">
        

        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              {courseName}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              All semesters
            </h2>
          </div>
          <p className="text-sm text-slate-500">8 semesters · 4 academic years</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {semesters.map(({ number, year }) => {
            const isSelected = selectedSemester === number

            return (
              <Link
                key={number}
                to={`/courses/${courseId}/semesters/${number}`}
                aria-current={isSelected ? 'page' : undefined}
                className={`group rounded-2xl border bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-100/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  isSelected
                    ? 'border-blue-500 ring-2 ring-blue-100'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={`flex size-12 items-center justify-center rounded-xl ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : 'bg-blue-50 text-blue-700 group-hover:bg-blue-100'
                    }`}
                  >
                    <BookOpen size={23} aria-hidden="true" />
                  </span>
                  <ArrowRight
                    size={19}
                    aria-hidden="true"
                    className="mt-1 text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600"
                  />
                </div>

                <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Year {year}
                </p>
                <h3 className="mt-1 text-xl font-bold text-slate-900">
                  Semester {number}
                </h3>
                <p className="mt-3 text-sm leading-6 text-slate-500">
                  Browse subjects and learning resources
                </p>
              </Link>
            )
          })}
        </div>
      </section>
    </main>
  )
}
