import { useState } from "react"
import JSZip from "jszip"
import DdwDropzone from "./ddw-dropzone"
import ThemeCategoryEditor, { SortableImage, makeSortableImages } from "./theme-category-editor"
import AppStore from "../stores/app"

interface DdwManifest {
    imageFilename?: string
    imageCredits?: string
    sunriseImageList?: number[]
    dayImageList?: number[]
    sunsetImageList?: number[]
    nightImageList?: number[]
}

const getMimeType = (filename: string): string => {
    const lower = filename.toLowerCase()
    if (lower.endsWith(".png")) return "image/png"
    if (lower.endsWith(".gif")) return "image/gif"
    if (lower.endsWith(".bmp")) return "image/bmp"
    if (lower.endsWith(".webp")) return "image/webp"
    if (lower.endsWith(".tiff") || lower.endsWith(".tif")) return "image/tiff"
    return "image/jpeg"
}

const EditDdw = () => {
    const [loaded, setLoaded] = useState(false)
    const [ddwError, setDdwError] = useState("")
    const [sunriseThumbnails, setSunriseThumbnails] = useState<SortableImage[]>([])
    const [dayThumbnails, setDayThumbnails] = useState<SortableImage[]>([])
    const [sunsetThumbnails, setSunsetThumbnails] = useState<SortableImage[]>([])
    const [nightThumbnails, setNightThumbnails] = useState<SortableImage[]>([])
    const [themeName, setThemeName] = useState("")
    const [imageCredits, setImageCredits] = useState("")

    const loadDdwFile = async (file: File) => {
        AppStore.loadingMessage = "Loading .ddw theme..."
        AppStore.loading = true
        setDdwError("")

        try {
            const zip = await JSZip.loadAsync(file)
            const entryNames = Object.keys(zip.files).filter(
                name => !zip.files[name].dir && !name.startsWith("__MACOSX/")
            )

            const jsonEntryName = entryNames.find(name => name.toLowerCase().endsWith(".json"))
            if (!jsonEntryName) {
                throw new Error("No .json manifest found inside the .ddw file.")
            }

            const jsonText = await zip.files[jsonEntryName].async("string")
            const manifest: DdwManifest = JSON.parse(jsonText)

            const jsonBaseDir = jsonEntryName.includes("/")
                ? jsonEntryName.slice(0, jsonEntryName.lastIndexOf("/") + 1)
                : ""
            const defaultName = jsonEntryName
                .slice(jsonBaseDir.length)
                .replace(/\.json$/i, "")
                .replace(/[^a-zA-Z0-9_-]/g, "_")

            const imagePattern = manifest.imageFilename || `${defaultName}_*.jpg`

            const findZipEntry = (targetName: string): JSZip.JSZipObject | undefined => {
                const withDir = jsonBaseDir + targetName
                if (zip.files[withDir] && !zip.files[withDir].dir) return zip.files[withDir]
                if (zip.files[targetName] && !zip.files[targetName].dir) return zip.files[targetName]
                const lowerTarget = targetName.toLowerCase()
                const matchedName = entryNames.find(
                    name => name.toLowerCase() === lowerTarget || name.toLowerCase().endsWith("/" + lowerTarget)
                )
                return matchedName ? zip.files[matchedName] : undefined
            }

            const loadCategory = async (indices?: number[]): Promise<SortableImage[]> => {
                if (!Array.isArray(indices) || indices.length === 0) return []
                const blobs: Blob[] = []
                for (const idx of indices) {
                    const filename = imagePattern.replace("*", String(idx))
                    const entry = findZipEntry(filename)
                    if (entry) {
                        const rawBlob = await entry.async("blob")
                        blobs.push(new Blob([rawBlob], { type: getMimeType(filename) }))
                    }
                }
                return makeSortableImages(blobs)
            }

            const [sunrise, day, sunset, night] = await Promise.all([
                loadCategory(manifest.sunriseImageList),
                loadCategory(manifest.dayImageList),
                loadCategory(manifest.sunsetImageList),
                loadCategory(manifest.nightImageList),
            ])

            if (sunrise.length + day.length + sunset.length + night.length === 0) {
                throw new Error("No images referenced by the theme manifest were found in the .ddw file.")
            }

            setSunriseThumbnails(sunrise)
            setDayThumbnails(day)
            setSunsetThumbnails(sunset)
            setNightThumbnails(night)
            setThemeName(defaultName)
            setImageCredits(manifest.imageCredits ?? "")
            setLoaded(true)
        } catch (err) {
            setDdwError(err instanceof Error ? err.message : "There was a problem reading the .ddw file.")
        } finally {
            AppStore.loading = false
        }
    }

    const resetEditor = () => {
        setLoaded(false)
        setDdwError("")
        setSunriseThumbnails([])
        setDayThumbnails([])
        setSunsetThumbnails([])
        setNightThumbnails([])
        setThemeName("")
        setImageCredits("")
    }

    return (
        <div className="content">
            <div className="content-block">
                {!loaded ? (
                    <>
                        Drag a .ddw file into the dropzone, or click the "+" button. <br />
                        You can reorder images, move them between categories, remove them, or add new ones.
                    </>
                ) : (
                    <>
                        Reorder images, drag them between categories, delete with "X", or add new ones with "+". <br />
                        <span className="content-link-text hover-fade" onClick={resetEditor} style={{ textDecoration: "underline", cursor: "pointer" }}>
                            Load a different .ddw file
                        </span>
                    </>
                )}
            </div>
            {!loaded && (
                <>
                    <DdwDropzone
                        onDrop={loadDdwFile}
                        onReject={() => setDdwError("Please select a valid .ddw file.")}
                    />
                    {ddwError && (
                        <div className="content-block">
                            <span className="error-text">Error: {ddwError}</span>
                        </div>
                    )}
                </>
            )}
            {loaded && (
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
                    imageCredits={imageCredits}
                    setImageCredits={setImageCredits}
                    showCreditsField
                    requireAllCategories={false}
                    submitLabel="Save .ddw file"
                    loadingMessage="Saving theme..."
                />
            )}
        </div>
    )
}

export default EditDdw
