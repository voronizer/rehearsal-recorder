import { useRef, useState } from "react"
import { Ellipsis } from "lucide-react"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { FieldError } from "@/components/ui/field"
import { useDeleteTake, useMoveTake } from "../api"
import { quoted, takeText, type TakeNaming } from "../shell/words"
import { MoveSub, type Movable } from "./move"

/**
 * ⋯ by a take, with **Move to song** and **Delete take**. The take goes to
 * the Trash, where anyone can put it back for 30 days, so the button is the
 * accent, not red. `onGone` takes the panel or page away from the take
 * before it goes. `row`: the menu of a take in a list.
 *
 * On the take's own page (`levels`) **РЭХА's levels** comes between them: it
 * forgets your levels for the take's tracks, and is off while none of them
 * has one of yours that is not РЭХА's.
 */
export function TakeMenu({
  take,
  onGone,
  row,
  levels,
}: {
  take: Movable & TakeNaming
  onGone?: () => void
  row?: boolean
  levels?: { on: boolean; back: () => void }
}) {
  const remove = useDeleteTake()
  const move = useMoveTake()
  const [asking, setAsking] = useState(false)
  // Open here: a song picked in Move to song's list closes it, as a line of the menu would.
  const [open, setOpen] = useState(false)
  // New song… puts the focus in its field; the menu, closing, must not take it back to ⋯.
  const naming = useRef(false)
  const error = remove.error ?? move.error
  return (
    <>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-row" aria-label={`What to do with ${take.name}`}>
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        {/* No scroll of its own: the Move to song list sits inside this
            menu, and End in that list would scroll the menu from under the
            pointer, which closes the list (seen in Chrome 159). Three lines
            always fit. */}
        <DropdownMenuContent
          align="end"
          className="overflow-visible"
          onCloseAutoFocus={(e) => {
            if (naming.current) e.preventDefault()
            naming.current = false
          }}
        >
          <MoveSub take={take} move={move} row={row} onNew={() => (naming.current = true)} onDone={() => setOpen(false)} />
          {levels && (
            <DropdownMenuItem disabled={!levels.on} onSelect={levels.back}>
              РЭХА's levels
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={() => setAsking(true)}>Delete take</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <FieldError>{error?.message}</FieldError>
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={asking ? `Delete ${quoted(takeText(take))}?` : null}
        description={asking ? "It goes to the Trash, where anyone in the band can put it back for 30 days. In РЭХА it stays as it is." : null}
        actionLabel="Delete take"
        destructive={false}
        onConfirm={() => {
          onGone?.()
          remove.mutate(take.uid)
        }}
      />
    </>
  )
}
