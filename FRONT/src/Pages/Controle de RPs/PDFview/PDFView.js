import RPpdf from '../RPpdf';
import './PDFView.css';
import { Document as Doc, Page as Pag, pdfjs } from 'react-pdf';
import { useContext, useEffect, useRef, useState } from 'react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import axiosInstance from '../../../Components/Axios/axios';
import { AuthContext } from '../../../Components/Contexts/AuthContext';
import { FourSquare } from 'react-loading-indicators';

pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

export const PDFView = (props) => {
    const { headers, userData } = useContext(AuthContext);

    const [finalPDF, setFinalPDF] = useState();
    const [numPages, setNumPages] = useState();
    const [anexos, setAnexos] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [stamps, setStamps] = useState();
    const [isPlacing, setIsPlacing] = useState(false);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [FaixasPorAnexo, setFaixasPorAnexo] = useState([]);
    const [pdfViewAnexos, setPdfViewAnexos] = useState([]);
    const [loadingAnexos, setLoadingAnexos] = useState(false);
    const [assinatura, setAssinatura] = useState();
    const [assinaturablob, setAssinaturablob] = useState();
    const [userID, setUserID] = useState();
    const [posAssinatura, setPosAssinatura] = useState(false);
    const [posCarimbo, setPosCarimbo] = useState(false);
    const [cPage, setCPage] = useState(1);

    const pdfContainerRef = useRef(null);
    const [pdfUrlAtual, setPdfUrlAtual] = useState(null);

    useEffect(() => {
        if (props.rpanexos) {
            const apenasPDFs = props.rpanexos.filter(
                (a) => a.contentType === 'application/pdf'
            );
            setPdfViewAnexos(apenasPDFs);
        }
    }, [props.rpanexos]);

    useEffect(() => {
        let objectUrlAssinatura = null;

        const fetchUserAndSignature = async () => {
            try {
                const reqUser = await axiosInstance.get('/user/id', { headers });
                const userId = reqUser.data;
                setUserID(userId);

                const reqSig = await axiosInstance.get(`/user/signature?id=${userId}`, {
                    headers: { ...headers },
                    responseType: 'blob',
                });

                const pngBlob = await convertBlobToPng(reqSig.data);
                objectUrlAssinatura = URL.createObjectURL(pngBlob);

                setAssinaturablob(objectUrlAssinatura);
                setAssinatura(pngBlob);
            } catch (err) {
                console.error('Erro ao buscar assinatura:', err);
            }
        };

        fetchUserAndSignature();

        return () => {
            if (objectUrlAssinatura) {
                URL.revokeObjectURL(objectUrlAssinatura);
            }
        };
    }, [headers]);

    useEffect(() => {
        const carregarPDFs = async () => {
            setNumPages(0);
            setFinalPDF(null);
            setAnexos([]);
            setCPage(1);
            setCurrentPage(1);
            setFaixasPorAnexo([]);

            if (pdfUrlAtual) {
                URL.revokeObjectURL(pdfUrlAtual);
                setPdfUrlAtual(null);
            }

            if (props.rpanexos && props.rpanexos.length > 0) {
                const pdfBuffers = pdfViewAnexos.map((anexo) =>
                    base64ToArrayBuffer(anexo.anexo)
                );

                if (pdfBuffers.length > 0) {
                    try {
                        let totalPages = 0;
                        const ranges = [];

                        for (let i = 0; i < pdfBuffers.length; i++) {
                            const buffer = pdfBuffers[i];
                            const anexo = pdfViewAnexos[i];

                            const pdfDoc = await PDFDocument.load(buffer);
                            const pageCount = pdfDoc.getPageCount();

                            const start = totalPages + 1;
                            const end = totalPages + pageCount;

                            ranges.push({
                                nome: anexo.originalFilename || `anexo${i + 1}.pdf`,
                                start,
                                end,
                            });

                            totalPages = end;
                        }

                        setNumPages(totalPages);

                        const combinedPdfBytes = await mergePdfs(pdfBuffers);
                        const pdfBlob = new Blob([combinedPdfBytes], {
                            type: 'application/pdf',
                        });
                        const pdfUrl = URL.createObjectURL(pdfBlob);

                        setPdfUrlAtual(pdfUrl);
                        setAnexos(pdfUrl);
                        setFaixasPorAnexo(ranges);
                    } catch (err) {
                        console.error('Erro ao processar PDFs:', err);
                    }
                }
            }
        };

        carregarPDFs();

        return () => {
            if (pdfUrlAtual) {
                URL.revokeObjectURL(pdfUrlAtual);
            }
        };
    }, [pdfViewAnexos]);

    useEffect(() => {
        setCurrentPage(cPage);
    }, [cPage]);

    const onDocumentLoadSuccess = ({ numPages }) => {
        setNumPages(numPages);
    };

    const getPageWrapper = () => {
        if (!pdfContainerRef.current) return null;

        const wrappers = pdfContainerRef.current.querySelectorAll('.react-pdf__Page');
        return wrappers?.[0] || null;
    };

    const getCanvasElement = () => {
        const pageWrapper = getPageWrapper();
        if (!pageWrapper) return null;
        return pageWrapper.querySelector('canvas');
    };

    const getPointerPositionInsidePage = (event) => {
        const pageWrapper = getPageWrapper();
        if (!pageWrapper) return null;

        const rect = pageWrapper.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        return {
            x,
            y,
            visualWidth: rect.width,
            visualHeight: rect.height,
        };
    };

    const handleMouseMove = (e) => {
        if (!isPlacing) return;

        const pos = getPointerPositionInsidePage(e);
        if (!pos) return;

        setMousePos({ x: pos.x, y: pos.y });
    };

    const handleClick = (event) => {
        if (!isPlacing) return;

        const pos = getPointerPositionInsidePage(event);
        if (!pos) return;

        setStamps({ x: pos.x, y: pos.y });
        setIsPlacing(false);
    };

    const arrayBufferToBase64 = (buffer) => {
        let binary = '';
        const bytes = new Uint8Array(buffer);
        const len = bytes.byteLength;

        for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(bytes[i]);
        }

        return window.btoa(binary);
    };

    function base64ToArrayBuffer(base64) {
        const binaryString = window.atob(base64);
        const binaryLen = binaryString.length;
        const bytes = new Uint8Array(binaryLen);

        for (let i = 0; i < binaryLen; i++) {
            const ascii = binaryString.charCodeAt(i);
            bytes[i] = ascii;
        }

        return bytes.buffer;
    }

    const mergePdfs = async (pdfArrayBuffers) => {
        const mergedPdf = await PDFDocument.create();

        if (finalPDF) {
            const pdfDoc = await PDFDocument.load(finalPDF);
            const pages = await mergedPdf.copyPages(
                pdfDoc,
                pdfDoc.getPages().map((_, index) => index)
            );
            pages.forEach((page) => mergedPdf.addPage(page));
        }

        if (pdfArrayBuffers.length > 0) {
            for (const pdfBytes of pdfArrayBuffers) {
                const pdfDoc = await PDFDocument.load(pdfBytes);
                const pages = await mergedPdf.copyPages(
                    pdfDoc,
                    pdfDoc.getPages().map((_, index) => index)
                );
                pages.forEach((page) => mergedPdf.addPage(page));
            }
        }

        return await mergedPdf.save();
    };

    async function convertBlobToPng(imageBlob) {
        const img = await createImageBitmap(imageBlob);

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const { data, width, height } = imgData;

        const threshold = 200;
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            if (r > threshold && g > threshold && b > threshold) {
                data[i + 3] = 0;
            }
        }

        ctx.putImageData(imgData, 0, 0);

        const imgDataAfter = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const { data: data2 } = imgDataAfter;

        let top = height,
            left = width,
            right = 0,
            bottom = 0;

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const idx = (y * width + x) * 4;
                const a = data2[idx + 3];

                if (a > 10) {
                    if (x < left) left = x;
                    if (x > right) right = x;
                    if (y < top) top = y;
                    if (y > bottom) bottom = y;
                }
            }
        }

        if (right <= left || bottom <= top) {
            console.warn('⚠️ Nenhum conteúdo detectado para recortar.');
            return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        }

        const trimmedWidth = right - left + 1;
        const trimmedHeight = bottom - top + 1;
        const trimmedCanvas = document.createElement('canvas');

        trimmedCanvas.width = trimmedWidth;
        trimmedCanvas.height = trimmedHeight;

        trimmedCanvas
            .getContext('2d')
            .drawImage(
                canvas,
                left,
                top,
                trimmedWidth,
                trimmedHeight,
                0,
                0,
                trimmedWidth,
                trimmedHeight
            );

        return new Promise((resolve) => {
            trimmedCanvas.toBlob(resolve, 'image/png');
        });
    }

    const formatarDataCarimboDia = () => {
        const data = new Date();
        return `${data.getDate()}`;
    };

    const formatarDataCarimboMes = () => {
        const data = new Date();
        return `${data.toLocaleString('pt-BR', { month: 'long' })}`;
    };

    const formatarDataCarimboAno = () => {
        const data = new Date();
        return `${data.getFullYear().toString().slice(2)}`;
    };

    const getPageScaleFactor = (page) => {
        const pdfPageWidth = page.getWidth();
        const pdfPageHeight = page.getHeight();

        const baseWidth = 595.28;
        const baseHeight = 841.89;

        const scaleFactor = Math.min(
            pdfPageWidth / baseWidth,
            pdfPageHeight / baseHeight
        );

        return scaleFactor;
    };

    const aplicarCarimbo = async () => {
        if (!stamps) return;

        setLoadingAnexos(true);

        try {
            const faixa = FaixasPorAnexo.find(
                (faixa) => currentPage >= faixa.start && currentPage <= faixa.end
            );

            if (!faixa) {
                alert('Não foi possível identificar o anexo.');
                return;
            }

            const anexoIndex = FaixasPorAnexo.indexOf(faixa);
            const paginaRelativa = currentPage - faixa.start + 1;
            const anexo = pdfViewAnexos[anexoIndex];

            if (!anexo) {
                alert('Anexo PDF não encontrado.');
                return;
            }

            const canvas = getCanvasElement();
            if (!canvas) {
                alert('Não foi possível localizar a área visível do PDF.');
                return;
            }

            const visualWidth = canvas.offsetWidth;
            const visualHeight = canvas.offsetHeight;

            const pdfBuffer = base64ToArrayBuffer(anexo.anexo);
            const pdfDoc = await PDFDocument.load(pdfBuffer);

            const pngImageBytes = await fetch('/assets/atesto.png').then((res) =>
                res.arrayBuffer()
            );
            const pngImage = await pdfDoc.embedPng(pngImageBytes);

            const page = pdfDoc.getPage(paginaRelativa - 1);
            const pdfPageWidth = page.getWidth();
            const pdfPageHeight = page.getHeight();

            const pageScaleFactor = getPageScaleFactor(page);

            const baseScale = 0.4;
            const finalScale = baseScale * pageScaleFactor;

            const imgDims = pngImage.scale(finalScale);

            const finalWidth = imgDims.width - 30 * pageScaleFactor;
            const finalHeight = imgDims.height - 40 * pageScaleFactor;

            const xPDF =
                (stamps.x / visualWidth) * pdfPageWidth - finalWidth / 2;

            const yPDF =
                pdfPageHeight -
                (stamps.y / visualHeight) * pdfPageHeight -
                finalHeight / 2;

            page.drawImage(pngImage, {
                x: xPDF,
                y: yPDF,
                width: finalWidth,
                height: finalHeight,
            });

            const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

            page.drawText(formatarDataCarimboDia(), {
                x: xPDF + 60 * pageScaleFactor,
                y: yPDF + finalHeight - 32 * pageScaleFactor,
                size: 9 * pageScaleFactor,
                color: rgb(0, 0, 0),
                font: helveticaFont,
                rotate: { type: 'degrees', angle: -1 },
            });

            page.drawText(formatarDataCarimboMes(), {
                x: xPDF + 90 * pageScaleFactor,
                y: yPDF + finalHeight - 32 * pageScaleFactor,
                size: 9 * pageScaleFactor,
                color: rgb(0, 0, 0),
                font: helveticaFont,
                rotate: { type: 'degrees', angle: -1 },
            });

            page.drawText(formatarDataCarimboAno(), {
                x: xPDF + 165 * pageScaleFactor,
                y: yPDF + finalHeight - 33.9 * pageScaleFactor,
                size: 9 * pageScaleFactor,
                color: rgb(0, 0, 0),
                font: helveticaFont,
                rotate: { type: 'degrees', angle: -1 },
            });

            const newPdfBytes = await pdfDoc.save();

            const formData = new FormData();
            formData.append(
                'file',
                new Blob([newPdfBytes], { type: 'application/pdf' }),
                anexo.originalFilename
            );

            await axiosInstance.patch(`rp/editanexo/${anexo.id}`, formData, {
                headers,
            });

            const newBase64 = arrayBufferToBase64(newPdfBytes);
            const updatedAnexo = { ...anexo, anexo: newBase64 };

            setPdfViewAnexos((prev) =>
                prev.map((a) => (a.id === anexo.id ? updatedAnexo : a))
            );

            alert(
                `Carimbo aplicado e salvo no anexo "${faixa.nome}", página ${paginaRelativa}`
            );
            setStamps(undefined);
        } catch (error) {
            console.error('Erro ao aplicar carimbo:', error);
            alert('Ocorreu um erro ao aplicar ou salvar o carimbo.');
        } finally {
            setLoadingAnexos(false);
        }
    };

    const aplicarAssinatura = async () => {
        if (!stamps || !assinatura) return;

        const cmToPt = (cm) => cm * 28.35;

        setLoadingAnexos(true);

        try {

            const faixa = FaixasPorAnexo.find(
                (faixa) => currentPage >= faixa.start && currentPage <= faixa.end
            );

            if (!faixa) {
                alert('Não foi possível identificar o anexo.');
                return;
            }

            const anexoIndex = FaixasPorAnexo.indexOf(faixa);
            const paginaRelativa = currentPage - faixa.start + 1;
            const anexo = pdfViewAnexos[anexoIndex];

            if (!anexo) {
                alert('Anexo PDF não encontrado.');
                return;
            }

            const canvas = getCanvasElement();
            if (!canvas) {
                alert('Não foi possível localizar a área visível do PDF.');
                return;
            }

            const visualWidth = canvas.offsetWidth;
            const visualHeight = canvas.offsetHeight;

            const pdfBuffer = base64ToArrayBuffer(anexo.anexo);
            const pdfDoc = await PDFDocument.load(pdfBuffer);

            const assinaturaBytes = await assinatura.arrayBuffer();
            const assinaturaImg = await pdfDoc.embedPng(assinaturaBytes);

            const page = pdfDoc.getPage(paginaRelativa - 1);
            const pdfPageWidth = page.getWidth();
            const pdfPageHeight = page.getHeight();

            const pageScaleFactor = getPageScaleFactor(page);

            const widthPDF = cmToPt(3.3) * pageScaleFactor;
            const heightPDF = cmToPt(1.9) * pageScaleFactor;

            const xPDF =
                (stamps.x / visualWidth) * pdfPageWidth - widthPDF / 2;

            const yPDF =
                pdfPageHeight -
                (stamps.y / visualHeight) * pdfPageHeight -
                heightPDF / 2;

            page.drawImage(assinaturaImg, {
                x: xPDF,
                y: yPDF,
                width: widthPDF,
                height: heightPDF,
            });

            const newPdfBytes = await pdfDoc.save();

            const formData = new FormData();
            formData.append(
                'file',
                new Blob([newPdfBytes], { type: 'application/pdf' }),
                anexo.originalFilename
            );

            await axiosInstance.patch(`rp/editanexo/${anexo.id}`, formData, {
                headers,
            });

            const newBase64 = arrayBufferToBase64(newPdfBytes);
            const updatedAnexo = { ...anexo, anexo: newBase64 };

            setPdfViewAnexos((prev) =>
                prev.map((a) => (a.id === anexo.id ? updatedAnexo : a))
            );

            alert(
                `Assinatura aplicada e salva no anexo "${faixa.nome}", página ${paginaRelativa}`
            );
            setStamps(undefined);
        } catch (error) {
            console.error('Erro ao aplicar assinatura:', error);
            alert('Ocorreu um erro ao aplicar ou salvar a assinatura.');
        } finally {
            setLoadingAnexos(false);
        }
    };

    return (
        <dialog open style={{ zIndex: 11 }}>
                <>
                    <button
                        onClick={() => {
                            setIsPlacing(true);
                            setPosAssinatura(false);
                            setPosCarimbo(true);
                            setStamps(undefined);
                        }}
                        style={{
                            position: 'absolute',
                            top: 10,
                            right: 10,
                            zIndex: 100,
                            padding: '5px 10px',
                            backgroundColor: '#005466',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                        }}
                    >
                        {stamps && posCarimbo
                            ? 'Reposicionar carimbo'
                            : 'Posicionar Carimbo'}
                    </button>

                    <button
                        onClick={() => {
                            setIsPlacing(true);
                            setPosCarimbo(false);
                            setPosAssinatura(true);
                            setStamps(undefined);
                        }}
                        style={{
                            position: 'absolute',
                            top: 60,
                            right: 10,
                            zIndex: 100,
                            padding: '5px 10px',
                            backgroundColor: '#003642ff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                        }}
                    >
                        {stamps && posAssinatura
                            ? 'Reposicionar assinatura'
                            : 'Posicionar Assinatura'}
                    </button>

                    {stamps && !isPlacing ? (
                        <button
                            onClick={
                                posAssinatura
                                    ? aplicarAssinatura
                                    : posCarimbo
                                        ? aplicarCarimbo
                                        : null
                            }
                            style={{
                                position: 'absolute',
                                top: 100,
                                right: 10,
                                zIndex: 100,
                                padding: '5px 10px',
                                backgroundColor: 'green',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                            }}
                        >
                            {posAssinatura
                                ? 'Aplicar assinatura'
                                : posCarimbo
                                    ? 'Aplicar carimbo'
                                    : null}
                        </button>
                    ) : null}
                </>

            <div
                ref={pdfContainerRef}
                style={{
                    pointerEvents: loadingAnexos ? 'none' : 'auto',
                    border: '2px solid gray',
                    display: 'flex',
                    height: '90vh',
                    width: '100%',
                    borderRadius: '5px',
                    overflowY: 'scroll',
                    position: 'relative',
                    filter: loadingAnexos ? 'brightness(90%) blur(3px)' : null,
                }}
            >
                {anexos ? (
                    <Doc
                        loading={
                            <div
                                style={{
                                    width: 300,
                                    color: 'black',
                                    textAlign: 'center',
                                }}
                            >
                                Carregando PDF, aguarde...
                            </div>
                        }
                        file={anexos}
                        onLoadSuccess={onDocumentLoadSuccess}
                    >
                        <Pag
                            pageNumber={currentPage}
                            scale={1}
                            width={1000}
                            loading={<div style={{ color: 'black' }}>Carregando...</div>}
                            style={{ position: 'relative' }}
                            renderTextLayer={false}
                            renderAnnotationLayer={false}
                            onClick={handleClick}
                            onMouseMove={isPlacing ? handleMouseMove : undefined}
                        />

                        <div
                            style={{
                                marginLeft: '5px',
                                top: '0',
                                width: '100%',
                                position: 'absolute',
                                display: 'flex',
                                alignItems: 'start',
                                justifyContent: 'start',
                                pointerEvents: 'none',
                            }}
                        >
                            <label>
                                {
                                    FaixasPorAnexo.find(
                                        (faixa) =>
                                            currentPage >= faixa.start &&
                                            currentPage <= faixa.end
                                    )?.nome
                                }
                            </label>
                        </div>

                        <div
                            style={{
                                top: '0',
                                width: '100%',
                                position: 'absolute',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            {currentPage !== 1 ? (
                                <button
                                    style={{ marginRight: '10px' }}
                                    onClick={() => {
                                        setCPage(cPage - 1);
                                        setStamps(undefined);
                                    }}
                                >
                                    {'<'}
                                </button>
                            ) : null}

                            <label>
                                Página atual -{' '}
                                <input
                                    type="number"
                                    className="number_input_pag"
                                    style={{ width: '38px', border: 'none' }}
                                    defaultValue={currentPage}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            const value = parseInt(e.target.value);
                                            if (value > 0 && value <= numPages) {
                                                setCPage(value);
                                                setStamps(undefined);
                                            }
                                        }
                                    }}
                                />{' '}
                                / {numPages}
                            </label>

                            {currentPage !== numPages ? (
                                <button
                                    style={{ marginLeft: '10px' }}
                                    onClick={() => {
                                        setCPage(cPage + 1);
                                        setStamps(undefined);
                                    }}
                                >
                                    {'>'}
                                </button>
                            ) : null}
                        </div>
                    </Doc>
                ) : null}

                {isPlacing && posCarimbo ? (
                    <img
                        src="/assets/atesto.png"
                        className="stamp"
                        style={{
                            position: 'absolute',
                            left: mousePos.x,
                            top: mousePos.y,
                            opacity: 0.5,
                            transform: 'translate(-50%, -50%)',
                            pointerEvents: 'none',
                        }}
                        alt="Pré-visualização do carimbo"
                    />
                ) : stamps && posCarimbo ? (
                    <img
                        src="/assets/atesto.png"
                        className="stamp"
                        style={{
                            position: 'absolute',
                            left: stamps.x,
                            top: stamps.y,
                            opacity: 1,
                            transform: 'translate(-50%, -50%)',
                            pointerEvents: 'none',
                        }}
                        alt="Carimbo fixado"
                    />
                ) : null}

                {isPlacing && posAssinatura ? (
                    <img
                        src={assinaturablob}
                        className="stampassinatura"
                        style={{
                            position: 'absolute',
                            left: mousePos.x,
                            top: mousePos.y,
                            opacity: 0.5,
                            transform: 'translate(-50%, -50%)',
                            pointerEvents: 'none',
                        }}
                        alt="Pré-visualização da assinatura"
                    />
                ) : stamps && posAssinatura ? (
                    <img
                        src={assinaturablob}
                        className="stampassinatura"
                        style={{
                            position: 'absolute',
                            left: stamps.x,
                            top: stamps.y,
                            opacity: 1,
                            transform: 'translate(-50%, -50%)',
                            pointerEvents: 'none',
                        }}
                        alt="Assinatura fixada"
                    />
                ) : null}
            </div>

            {loadingAnexos ? (
                <div style={{ position: 'fixed', top: '90%', right: 0 }}>
                    <FourSquare size="small" color="lightblue" />
                </div>
            ) : null}
        </dialog>
    );
};