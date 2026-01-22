import { IconLink } from '@/components/icons'

export default function AboutPageEducationUniversity() {
  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <p className="text-theme-foreground">Bachelor of Science | Computer Science & Engineering</p>
          <a
            href="https://www.bubt.edu.bd"
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-1 inline-flex items-center gap-2"
          >
            <span className="text-sm italic group-hover:text-theme-link-foreground/80 group-hover:underline group-hover:underline-offset-3">
              Bangladesh University Of Business and Technology
            </span>
            <IconLink className="group-hover:text-theme-link-foreground/80" />
          </a>
        </div>

        <div className="flex flex-col items-end">
          <p className="text-theme-link-foreground">2022 - Present</p>
          <p className="mt-1 text-theme-foreground">Dhaka, Bangladesh</p>
        </div>
      </div>

      <div className="space-y-2 pl-4 text-theme-foreground">
        <p className="font-medium text-indigo-500">CGPA: 3.41 / 4.00</p>
        <p>
          Worked on academic and real-world inspired projects, gaining experience in system design and data-driven
          thinking.
        </p>
        <p>Built a face mask detection system using basic AI concepts and Kaggle datasets.</p>
        <p>Developed an IoT-based SOS system integrated with mobile and GPS tracking for emergency scenarios.</p>
        <p>Solved 32+ problems on Codeforces to strengthen problem-solving skills.</p>
        <p>Currently working on a customer segmentation model using machine learning for the final semester project.</p>
      </div>
    </div>
  )
}
