import type NoteOutput from "./NoteOutput.types.js"

type NoteList = {
    items: NoteOutput[]
    limit: number
    offset: number
}

export default NoteList
