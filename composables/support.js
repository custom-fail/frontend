import { ALL_COMMANDS } from '~/composables/commands'

const rawDocs = import.meta.glob(['../docs/*.md', '../docs/**/*.md'], {
    query: '?raw',
    import: 'default',
    eager: true,
})

const escapeHtml = (str) =>
    str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')

const slugify = (text) =>
    text
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')

const parseFrontmatter = (raw) => {
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
    if (!match) return { meta: {}, body: raw }

    const meta = {}
    for (const line of match[1].split(/\r?\n/)) {
        const idx = line.indexOf(':')
        if (idx === -1) continue
        const key = line.slice(0, idx).trim()
        let val = line.slice(idx + 1).trim()
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.slice(1, -1)
        }
        if (/^\d+$/.test(val)) {
            meta[key] = Number(val)
        } else {
            meta[key] = val
        }
    }
    return { meta, body: match[2] }
}

const formatInline = (text) => {
    const codeSpans = []
    let out = escapeHtml(text).replace(/`([^`]+)`/g, (_, code) => {
        const idx = codeSpans.length
        codeSpans.push(`<code>${code}</code>`)
        return `\u0000CODE${idx}\u0000`
    })

    out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
        const isExternal = /^https?:\/\//i.test(url)
        const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''
        return `<a href="${url}"${attrs}>${label}</a>`
    })

    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>')

    out = out.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeSpans[Number(i)])
    return out
}

const renderMarkdown = (markdown) => {
    const lines = markdown.replace(/\r\n/g, '\n').split('\n')
    const html = []
    const toc = []

    let i = 0
    while (i < lines.length) {
        const line = lines[i]

        if (!line.trim()) {
            i++
            continue
        }

        if (line.trim().startsWith('```')) {
            const lang = line.trim().slice(3).trim()
            const codeLines = []
            i++
            while (i < lines.length && !lines[i].trim().startsWith('```')) {
                codeLines.push(lines[i])
                i++
            }
            i++
            html.push(`<pre><code class="language-${escapeHtml(lang || 'text')}">${escapeHtml(codeLines.join('\n'))}</code></pre>`)
            continue
        }

        const headingMatch = line.match(/^(#{1,4})\s+(.+)$/)
        if (headingMatch) {
            const level = headingMatch[1].length
            const rawText = headingMatch[2].trim()
            const id = slugify(rawText)
            if (level === 2 || level === 3) {
                toc.push({ id, text: rawText, level })
            }
            html.push(`<h${level} id="${id}">${formatInline(rawText)}</h${level}>`)
            i++
            continue
        }

        if (/^---+$/.test(line.trim())) {
            html.push('<hr />')
            i++
            continue
        }

        if (line.trim().startsWith('>')) {
            const quoteLines = []
            while (i < lines.length && lines[i].trim().startsWith('>')) {
                quoteLines.push(lines[i].trim().replace(/^>\s?/, ''))
                i++
            }
            html.push(`<blockquote><p>${formatInline(quoteLines.join(' '))}</p></blockquote>`)
            continue
        }

        if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]+\s*$/.test(lines[i + 1])) {
            const parseRow = (row) =>
                row
                    .trim()
                    .replace(/^\|/, '')
                    .replace(/\|$/, '')
                    .split('|')
                    .map((cell) => cell.trim())

            const headers = parseRow(line)
            i += 2
            const rows = []
            while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
                rows.push(parseRow(lines[i]))
                i++
            }

            const thead = `<thead><tr>${headers.map((h) => `<th>${formatInline(h)}</th>`).join('')}</tr></thead>`
            const tbody = `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${formatInline(c)}</td>`).join('')}</tr>`).join('')}</tbody>`
            html.push(`<div class="docs-table-wrap"><table>${thead}${tbody}</table></div>`)
            continue
        }

        if (/^\s*[-*]\s+/.test(line)) {
            const items = []
            while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
                items.push(`<li>${formatInline(lines[i].replace(/^\s*[-*]\s+/, ''))}</li>`)
                i++
            }
            html.push(`<ul>${items.join('')}</ul>`)
            continue
        }

        if (/^\s*\d+\.\s+/.test(line)) {
            const items = []
            while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
                items.push(`<li>${formatInline(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`)
                i++
            }
            html.push(`<ol>${items.join('')}</ol>`)
            continue
        }

        const paraLines = []
        while (
            i < lines.length &&
            lines[i].trim() &&
            !lines[i].trim().startsWith('```') &&
            !/^#{1,4}\s+/.test(lines[i]) &&
            !lines[i].trim().startsWith('>') &&
            !/^\s*[-*]\s+/.test(lines[i]) &&
            !/^\s*\d+\.\s+/.test(lines[i])
        ) {
            paraLines.push(lines[i].trim())
            i++
        }
        html.push(`<p>${formatInline(paraLines.join(' '))}</p>`)
    }

    return { html: html.join('\n'), toc }
}

const loadAllDocs = () => {
    const docs = Object.entries(rawDocs).map(([path, raw]) => {
        const slug = path.split('/').pop().replace(/\.md$/, '')
        const { meta, body } = parseFrontmatter(raw)
        const { html, toc } = renderMarkdown(body)

        return {
            slug,
            url: slug,
            title: meta.title || slug,
            description: meta.description || '',
            section: meta.section || 'General',
            sectionOrder: meta.sectionOrder ?? 99,
            order: meta.order ?? 99,
            html,
            toc,
            rawText: body.toLowerCase(),
        }
    })

    docs.push({
        slug: 'commands',
        url: 'commands',
        title: 'Commands & Context Menus',
        description: 'Searchable reference of all slash commands, options, default permissions, and context menus.',
        section: 'Reference',
        sectionOrder: 4,
        order: 1,
        html: '',
        toc: [],
        rawText: ALL_COMMANDS.map((c) => `${c.name} ${c.description} ${c.module} ${c.defaultPermission} ${c.args.map((a) => a.name).join(' ')}`).join(' ').toLowerCase(),
    })

    docs.sort((a, b) => a.sectionOrder - b.sectionOrder || a.order - b.order || a.title.localeCompare(b.title))
    return docs
}

const allDocs = loadAllDocs()

export const useDocs = () => {
    const sectionMap = new Map()
    for (const doc of allDocs) {
        if (!sectionMap.has(doc.section)) {
            sectionMap.set(doc.section, {
                name: doc.section,
                order: doc.sectionOrder,
                pages: [],
            })
        }
        sectionMap.get(doc.section).pages.push(doc)
    }

    const sections = Array.from(sectionMap.values()).sort((a, b) => a.order - b.order)

    const getDocBySlug = (slug) => {
        const index = allDocs.findIndex((d) => d.slug === slug)
        if (index === -1) return null
        return {
            doc: allDocs[index],
            prev: index > 0 ? allDocs[index - 1] : null,
            next: index < allDocs.length - 1 ? allDocs[index + 1] : null,
        }
    }

    return {
        docs: allDocs,
        sections,
        getDocBySlug,
    }
}

export const useSupportSectionsData = () => useDocs().sections
export const useSupportPagesData = () => Object.fromEntries(allDocs.map((d) => [d.slug, d]))
