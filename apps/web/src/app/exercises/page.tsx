"use client";
import {useState} from "react";
import {Sidebar} from "@/components/sidebar";
import {exercises} from "@/lib/exercise-catalog";
export default function Page(){
const [query,setQuery]=useState("");const [group,setGroup]=useState("Tous");const [equipment,setEquipment]=useState("Tous");
const normalize=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const results=exercises.filter(e=>(group==="Tous"||e.group===group)&&(equipment==="Tous"||e.equipment===equipment)&&normalize(e.name+" "+e.group+" "+e.equipment).includes(normalize(query.trim())));
return <div className="shell"><Sidebar/><main className="main" style={{background:"#101012",minHeight:"100vh"}}><div className="top"><div><p style={{color:"#ff777e"}}>MUSCUPRO GLOBAL</p><h1>Catalogue d’exercices</h1><p className="muted">Explore les mouvements à ton rythme.</p></div></div><div className="card" style={{background:"#202024",marginBottom:20}}><label className="field">Recherche<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nom, muscle ou matériel"/></label><label className="field">Groupe musculaire<select value={group} onChange={e=>setGroup(e.target.value)}>{["Tous",...new Set(exercises.map(e=>e.group))].map(g=><option key={g}>{g}</option>)}</select></label><label className="field">Matériel<select value={equipment} onChange={e=>setEquipment(e.target.value)}>{["Tous",...new Set(exercises.map(e=>e.equipment))].map(g=><option key={g}>{g}</option>)}</select></label><button className="button" style={{background:"#b91c29"}} onClick={()=>{setQuery("");setGroup("Tous");setEquipment("Tous")}}>Réinitialiser</button></div><p role="status">{results.length} exercice(s)</p><div className="module-grid">{results.map(e=><article className="card" style={{background:"#202024"}} key={e.id}><h2>{e.name}</h2><p>{e.group}</p><p className="muted">{e.equipment}</p></article>)}</div>{!results.length&&<p>Aucun exercice trouvé.</p>}</main></div>
}
