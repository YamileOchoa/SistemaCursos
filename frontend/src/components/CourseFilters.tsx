"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, FormEvent } from "react";

export default function CourseFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [categoria, setCategoria] = useState(params.get("categoria") ?? "");
  const [nivel, setNivel] = useState(params.get("nivel") ?? "");

  function applyFilters(e: FormEvent) {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (search) qs.set("search", search);
    if (categoria) qs.set("categoria", categoria);
    if (nivel) qs.set("nivel", nivel);
    router.push(`/courses${qs.toString() ? `?${qs.toString()}` : ""}`);
  }

  return (
    <form onSubmit={applyFilters} className="card mb-8 flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label className="label" htmlFor="search">Buscar</label>
        <input
          id="search"
          className="input"
          placeholder="Nombre del curso..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="sm:w-48">
        <label className="label" htmlFor="categoria">Categoría</label>
        <input
          id="categoria"
          className="input"
          placeholder="Ej: Diseño"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        />
      </div>
      <div className="sm:w-44">
        <label className="label" htmlFor="nivel">Nivel</label>
        <select id="nivel" className="input" value={nivel} onChange={(e) => setNivel(e.target.value)}>
          <option value="">Todos</option>
          <option value="BASICO">Básico</option>
          <option value="INTERMEDIO">Intermedio</option>
          <option value="AVANZADO">Avanzado</option>
        </select>
      </div>
      <button type="submit" className="btn-primary sm:w-auto">Filtrar</button>
    </form>
  );
}
