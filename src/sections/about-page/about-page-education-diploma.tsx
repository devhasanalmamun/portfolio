import { IconLink } from '@/components/icons'

export default function AboutPageEducationDiploma() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <p className="text-theme-foreground">Diploma in Engineering | Computer Science & Technology</p>

          <a
            href="https://simt.edu.bd/"
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-1 inline-flex items-center gap-2"
          >
            <span className="text-sm italic group-hover:text-theme-link-foreground/80 group-hover:underline group-hover:underline-offset-3">
              Saic Institute of Management and Technology
            </span>
            <IconLink className="group-hover:text-theme-link-foreground/80" />
          </a>
        </div>

        <div className="flex flex-col items-end">
          <p className="text-theme-link-foreground">08/2017 - 06/2022</p>
          <p className="mt-1 text-theme-foreground">Dhaka, Bangladesh</p>
        </div>
      </div>

      <div className="space-y-2 pl-4 text-theme-foreground">
        <p className="font-medium text-indigo-500">CGPA: 3.56 / 4.00</p>
        <p>
          At my last semster completed an internship at Naztech, gaining exposure to real-world software development
          workflows.
        </p>
        <p>Learned how teams operate in an Agile environment, including daily standups and task coordination.</p>
        <p>Worked on prototyping and collaborative development inside a professional team.</p>
      </div>
    </div>
  )
}
