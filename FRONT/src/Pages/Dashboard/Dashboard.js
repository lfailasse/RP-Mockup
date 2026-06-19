import React, { useEffect, useState } from "react";
import axiosInstance from "../../Components/Axios/axios";

export const Dashboard = () => {
    const [url, setUrl] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axiosInstance
            .get("api/metabase/dashboard/5")
            .then((response) => {
                setUrl(response.data.url);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Erro ao carregar dashboard:", err);
                setLoading(false);
            });
    }, []);

    if (loading) {
        return <div>Carregando dashboard...</div>;
    }

    if (!url) {
        return <div>Erro ao carregar dashboard</div>;
    }

    return (
        <div style={{ width: "100%", height: "100vh" }}>
            <iframe
                src={url}
                title="Metabase Dashboard"
                width="100%"
                height="100%"
                frameBorder="0"
            />
        </div>
    );
}