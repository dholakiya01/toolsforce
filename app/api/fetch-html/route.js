import { NextResponse } from "next/server";

export async function POST(request) {
    try {
        const body = await request.json();
        const { url } = body;

        if (!url) {
            return NextResponse.json(
                { error: "URL is required" },
                { status: 400 }
            );
        }

        let parsedUrl;

        try {
            parsedUrl = new URL(url);
        } catch {
            return NextResponse.json(
                { error: "Invalid URL" },
                { status: 400 }
            );
        }

        // Only allow http/https
        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            return NextResponse.json(
                {
                    error: "Only HTTP and HTTPS URLs are supported.",
                },
                { status: 400 }
            );
        }

        const response = await fetch(parsedUrl.href, {
            method: "GET",
            headers: {
                "User-Agent":
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Safari/537.36",
                Accept:
                    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
                "Accept-Language":
                    "en-US,en;q=0.9",
            },

            redirect: "follow",
            signal: AbortSignal.timeout(30000),
            cache: "no-store",
        });

        if (!response.ok) {
            return NextResponse.json(
                {
                    error: `Website returned HTTP ${response.status}`,
                    status: response.status,
                },
                { status: 502 }
            );
        }

        const contentType =
            response.headers.get("content-type") || "";

        // We only want HTML
        if (
            !contentType.includes("text/html") &&
            !contentType.includes("application/xhtml+xml")
        ) {
            return NextResponse.json(
                {
                    error: "The provided URL does not return an HTML page.",
                },
                { status: 415 }
            );
        }

        const html = await response.text();

        if (!html || !html.trim()) {
            return NextResponse.json(
                {
                    error: "The website returned an empty HTML response.",
                },
                { status: 502 }
            );
        }

        return NextResponse.json({
            success: true,
            html,
        });
    } catch (error) {
        console.error("FETCH HTML ERROR:", error);

        if (error?.name === "TimeoutError") {
            return NextResponse.json(
                {
                    error: "The website took too long to respond.",
                },
                { status: 504 }
            );
        }

        return NextResponse.json(
            {
                error:
                    error?.message ||
                    "Unable to fetch the website.",
            },
            { status: 500 }
        );
    }
}