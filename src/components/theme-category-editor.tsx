import { useState } from "react"
import { FiSunrise, FiSun, FiSunset, FiMoon, FiX } from "react-icons/fi"
import JSZip from "jszip"
import { useNavigate } from "react-router"
import { ReactSortable, ItemInterface } from "react-sortablejs"
import ImageDropzone from "./image-dropzone"
import AppStore from "../stores/app"
import ThemeStore from "../stores/theme"

export type SortableImage = ItemInterface & {
    id: string
    preview: string
    blob: Blob
}

let nextImageId = 0

export const makeSortableImages = (blobs: Blob[]): SortableImage[] =>
    blobs.map(blob => {
        const preview = URL.createObjectURL(blob)
        return {
            id: `img-${++nextImageId}`,
            preview,
            blob,
        }
    })

interface ThemeCategoryEditorProps {
    sunriseThumbnails: SortableImage[]
    setSunriseThumbnails: React.Dispatch<React.SetStateAction<SortableImage[]>>
    dayThumbnails: SortableImage[]
    setDayThumbnails: React.Dispatch<React.SetStateAction<SortableImage[]>>
    sunsetThumbnails: SortableImage[]
    setSunsetThumbnails: React.Dispatch<React.SetStateAction<SortableImage[]>>
    nightThumbnails: SortableImage[]
    setNightThumbnails: React.Dispatch<React.SetStateAction<SortableImage[]>>
    themeName: string
    setThemeName: (name: string) => void
    imageCredits?: string
    setImageCredits?: (credits: string) => void
    showCreditsField?: boolean
    requireAllCategories?: boolean
    submitLabel: string
    loadingMessage: string
}

const ThemeCategoryEditor = ({
    sunriseThumbnails,
    setSunriseThumbnails,
    dayThumbnails,
    setDayThumbnails,
    sunsetThumbnails,
    setSunsetThumbnails,
    nightThumbnails,
    setNightThumbnails,
    themeName,
    setThemeName,
    imageCredits = "Created by the .ddw Theme Creator",
    setImageCredits,
    showCreditsField = false,
    requireAllCategories = true,
    submitLabel,
    loadingMessage,
}: ThemeCategoryEditorProps) => {
    const navigate = useNavigate()
    const [errorFlag, setErrorFlag] = useState(" hidden")
    const [errorText, setErrorText] = useState("")
    const [hoverFlag, setHoverFlag] = useState(" hover-fade-no-pointer")
    const [dragFlag, setDragFlag] = useState("")

    const createTheme = (event: React.SyntheticEvent<HTMLFormElement>) => {
        event.preventDefault()
        const trimmedName = themeName.trim()

        if (requireAllCategories && (sunriseThumbnails.length === 0 || dayThumbnails.length === 0 || sunsetThumbnails.length === 0 || nightThumbnails.length === 0)) {
            setErrorFlag(" visible")
            setErrorText("Please provide at least one image for each category.")
            return
        }
        if (!requireAllCategories && (dayThumbnails.length === 0 || nightThumbnails.length === 0)) {
            setErrorFlag(" visible")
            setErrorText("Please provide at least one day image and one night image.")
            return
        }
        if (trimmedName.length < 1) {
            setErrorFlag(" visible")
            setErrorText("Please enter a theme name.")
            return
        }
        if (!trimmedName.match("^[a-zA-Z0-9_-]*$")) {
            setErrorFlag(" visible")
            setErrorText("Please enter letters, numbers, underscores, or hyphens only.")
            return
        }

        setErrorFlag(" hidden")
        setErrorText("")

        let count = 1
        const zip = new JSZip()
        const addCategory = (list: SortableImage[]): number[] => {
            const indices: number[] = []
            list.forEach(item => {
                indices.push(count)
                const file = new File([item.blob], `${trimmedName}_${count++}.jpg`, { type: "image/jpeg" })
                zip.file(file.name, file)
            })
            return indices
        }

        const sunriseImageList = addCategory(sunriseThumbnails)
        const dayImageList = addCategory(dayThumbnails)
        const sunsetImageList = addCategory(sunsetThumbnails)
        const nightImageList = addCategory(nightThumbnails)

        const themeJson: Record<string, unknown> = {
            imageFilename: `${trimmedName}_*.jpg`,
            imageCredits: imageCredits.trim() || "Created by the .ddw Theme Creator",
        }
        if (sunriseImageList.length > 0) themeJson.sunriseImageList = sunriseImageList
        themeJson.dayImageList = dayImageList
        if (sunsetImageList.length > 0) themeJson.sunsetImageList = sunsetImageList
        themeJson.nightImageList = nightImageList

        zip.file(`${trimmedName}.json`, JSON.stringify(themeJson, null, 2))
        AppStore.loadingMessage = loadingMessage
        AppStore.loading = true
        zip.generateAsync({ type: "blob" }).then(result => {
            ThemeStore.themeData = result
            ThemeStore.themeName = trimmedName
            navigate("/result")
        })
    }

    const sortableProps = {
        group: "images",
        className: "thumbnail-sortable",
        animation: 150,
        invertSwap: true,
        swapThreshold: 0.65,
        emptyInsertThreshold: 75,
        onChoose: () => { setHoverFlag(""); setDragFlag(" dragging") },
        onUnchoose: () => { setHoverFlag(" hover-fade-no-pointer"); setDragFlag("") },
        ghostClass: "thumbnail-placeholder",
        forceFallback: true,
    }

    const categories = [
        { label: "Sunrise images:", icon: <FiSunrise />, list: sunriseThumbnails, setList: setSunriseThumbnails },
        { label: "Day images:", icon: <FiSun />, list: dayThumbnails, setList: setDayThumbnails },
        { label: "Sunset images:", icon: <FiSunset />, list: sunsetThumbnails, setList: setSunsetThumbnails },
        { label: "Night images:", icon: <FiMoon />, list: nightThumbnails, setList: setNightThumbnails },
    ]

    return (
        <form name="form" onSubmit={createTheme}>
            <div className="category-grid">
                {categories.map(({ label, icon, list, setList }) => (
                    <div className="category" key={label}>
                        <div className="category-header-text">{icon}&nbsp;{label}</div>
                        <div className="category-content">
                            <ImageDropzone multiple onDrop={(files) => {
                                const items = makeSortableImages(files)
                                setList(prev => prev.concat(items))
                            }} />
                            <div className="thumbnail-container">
                                <ReactSortable list={list} setList={setList} {...sortableProps}>
                                    {list.map(file => (
                                        <div className={"thumbnail draggable" + hoverFlag + dragFlag} key={file.id}>
                                            <button
                                                type="button"
                                                className="thumbnail-delete"
                                                onClick={() => setList(prev => prev.filter(f => f.id !== file.id))}
                                            >
                                                <FiX />
                                            </button>
                                            <div className="thumbnail-inner">
                                                <img src={file.preview} className="thumbnail-image" />
                                            </div>
                                        </div>
                                    ))}
                                </ReactSortable>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="content-block row">
                <input
                    type="text"
                    id="theme-name"
                    name="theme-name"
                    className="content-text-field"
                    placeholder="Name of theme"
                    value={themeName}
                    onChange={(e) => setThemeName(e.target.value)}
                />
                {showCreditsField && setImageCredits && (
                    <input
                        type="text"
                        id="image-credits"
                        name="image-credits"
                        className="content-text-field content-text-field-credits"
                        placeholder="Image credits (optional)"
                        value={imageCredits}
                        onChange={(e) => setImageCredits(e.target.value)}
                    />
                )}
            </div>
            <div className="content-block row">
                <input type="submit" value={submitLabel} className="content-button" />
                <span className={"error-text" + errorFlag}>{errorText}</span>
            </div>
            <div className="spacer" />
        </form>
    )
}

export default ThemeCategoryEditor
