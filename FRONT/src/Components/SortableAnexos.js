import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { MdBlock, MdDragIndicator } from 'react-icons/md'

function SortableItem({ anexo, onDownload, onDelete, canDelete }) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: anexo.id })

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
        cursor: isDragging ? 'grabbing' : 'default',
    }

    return (
        <div ref={setNodeRef} style={style} className='div_main_anexos_files'>
            <span
                {...attributes}
                {...listeners}
                style={{ cursor: 'grab', color: 'rgba(255,255,255,0.35)', display: 'flex', alignItems: 'center', flexShrink: 0, touchAction: 'none' }}
                title='Arrastar para reordenar'
            >
                <MdDragIndicator size={14} />
            </span>
            <label
                className='label_download_file'
                onClick={() => onDownload(anexo.anexo, anexo.originalFilename, anexo.contentType)}
                style={{ flex: 1, minWidth: 0 }}
            >
                {anexo.originalFilename}
            </label>
            {canDelete && (
                <div className='button_delete_anexo' onClick={() => onDelete(anexo.id, anexo.originalFilename)}>
                    <MdBlock size={12} />
                </div>
            )}
        </div>
    )
}

export function SortableAnexos({ anexos, setAnexos, onDownload, onDelete, canDelete, onReorder }) {
    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

    function handleDragEnd(event) {
        const { active, over } = event
        if (!over || active.id === over.id) return
        const oldIndex = anexos.findIndex(a => a.id === active.id)
        const newIndex = anexos.findIndex(a => a.id === over.id)
        const reordered = arrayMove(anexos, oldIndex, newIndex)
        setAnexos(reordered)
        onReorder(reordered.map(a => a.id))
    }

    return (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={anexos.map(a => a.id)} strategy={verticalListSortingStrategy}>
                {anexos.map(anexo => (
                    <SortableItem
                        key={anexo.id}
                        anexo={anexo}
                        onDownload={onDownload}
                        onDelete={onDelete}
                        canDelete={canDelete}
                    />
                ))}
            </SortableContext>
        </DndContext>
    )
}
