import { useState } from "react"
import ThemeCategoryEditor, { SortableImage } from "./theme-category-editor"

const CreateThemeFromImageSet = () => {
    const [sunriseThumbnails, setSunriseThumbnails] = useState<SortableImage[]>([])
    const [dayThumbnails, setDayThumbnails] = useState<SortableImage[]>([])
    const [sunsetThumbnails, setSunsetThumbnails] = useState<SortableImage[]>([])
    const [nightThumbnails, setNightThumbnails] = useState<SortableImage[]>([])
    const [themeName, setThemeName] = useState("")

    return (
        <div className="content">
            <div className="content-block">
                Drag your images into each category or click the "+" button. <br />
                The order of images determines when they will appear. <br />
                A minimum of one image is required for each category.
            </div>
            <ThemeCategoryEditor
                sunriseThumbnails={sunriseThumbnails}
                setSunriseThumbnails={setSunriseThumbnails}
                dayThumbnails={dayThumbnails}
                setDayThumbnails={setDayThumbnails}
                sunsetThumbnails={sunsetThumbnails}
                setSunsetThumbnails={setSunsetThumbnails}
                nightThumbnails={nightThumbnails}
                setNightThumbnails={setNightThumbnails}
                themeName={themeName}
                setThemeName={setThemeName}
                requireAllCategories
                submitLabel="Create .ddw file"
                loadingMessage="Creating theme..."
            />
        </div>
    )
}

export default CreateThemeFromImageSet
