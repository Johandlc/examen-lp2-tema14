import { AnimatePresence, motion } from 'motion/react'

/** Toasts del DESIGN-2: píldora negra abajo a la derecha. */
export default function Toasts({ toasts }) {
  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-[60] flex flex-col items-end gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}
            className="flex items-center gap-2 rounded-[30px] bg-obsidian px-5 py-2.5 text-sm font-medium text-paper">
            <span className="grid size-4 place-items-center rounded-full bg-paper text-[10px] text-obsidian">✓</span>{t.texto}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
