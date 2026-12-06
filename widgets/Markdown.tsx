'use client';
import ReactMarkdown from 'react-markdown';
export default function Markdown({text}:{text:string}){return <div className="markdown"><ReactMarkdown skipHtml components={{a:({href,children})=><a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,img:()=>null}}>{text}</ReactMarkdown></div>;}
