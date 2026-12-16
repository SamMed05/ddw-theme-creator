import { useMemo } from "react"
import { useDropzone } from "react-dropzone"
import { IoIosCheckmarkCircle } from "react-icons/io"
import { MdCancel, MdAdd } from "react-icons/md"

interface HeicDropzoneProps {
    onDrop: (file: File) => void
    onReject?: () => void
}

const HeicDropzone = ({ onDrop, onReject }: HeicDropzoneProps) => {
    const baseStyle: React.CSSProperties = {
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2,
        borderRadius: 2,
        borderColor: "#DDDDDD",
        borderStyle: "dashed",
        outline: "none",
        cursor: "pointer",
        marginRight: "1rem",
        marginBottom: "0.5rem",
        width: "calc(100% - 0.5rem * 3)",
        height: 100,
        padding: "0.5rem",
        boxSizing: "border-box",
    }

    const acceptStyle: React.CSSProperties = { borderColor: "#00E676", color: "#00E676" }
    const rejectStyle: React.CSSProperties = { borderColor: "#FF1744", color: "#FF1744" }

    // Omit `accept` from useDropzone so browsers that report an empty MIME type
    // for `.heic` during dragover don't falsely mark the file as rejected.
    const { getRootProps, getInputProps, isDragAccept, isDragReject } = useDropzone({
        multiple: false,
        onDrop: (acceptedFiles) => {
            const file = acceptedFiles[0]
            if (file && file.name.toLowerCase().endsWith(".heic")) {
                onDrop(file)
            } else {
                onReject?.()
            }
        },
    })

    const style = useMemo(() => ({
        ...baseStyle,
        ...(isDragAccept ? acceptStyle : {}),
        ...(isDragReject ? rejectStyle : {}),
    }), [isDragReject, isDragAccept])

    return (
        <div className="dropzone hover-fade">
            <div {...getRootProps({ style })}>
                <input {...getInputProps({ accept: ".heic" })} />
                {isDragAccept && <IoIosCheckmarkCircle className="dropzone-caption-icon" />}
                {isDragReject && <MdCancel className="dropzone-caption-icon" />}
                {!isDragAccept && !isDragReject && <MdAdd className="dropzone-caption-icon" />}
            </div>
        </div>
    )
}

export default HeicDropzone
