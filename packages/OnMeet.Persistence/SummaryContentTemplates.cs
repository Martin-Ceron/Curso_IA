namespace OnMeet.Persistence;

/// <summary>Deterministic Spanish summary content (Stitch P05 / preview).</summary>
public static class SummaryContentTemplates
{
    public const string ExecutiveSummary =
        "La reunión se centró en los objetivos de infraestructura del Q2, la experiencia de usuario y la migración de base de datos. " +
        "Se acordó priorizar la reducción de deuda técnica en un 30% antes del cierre del trimestre.";

    public static readonly string[] KeyPoints =
    [
        "Revisión del rendimiento del Q1 y oportunidades en backend.",
        "Propuesta de nuevos flujos de autenticación para mayor seguridad.",
        "Evaluación de capacidad del equipo de diseño para branding móvil.",
        "Calendario de despliegue para la fase beta de integración IA.",
    ];

    public static readonly string[] Decisions =
    [
        "**Aprobación de Arquitectura:** Aprobar arquitectura basada en microservicios para el módulo de transcripción.",
        "**Lanzamiento de Feature:** La función \"Resumen automático\" se lanzará en beta cerrada el 15 de junio.",
    ];

    public static readonly (string Text, string AssigneeName)[] ActionItems =
    [
        ("Enviar brief de marketing antes del miércoles", "Ana García"),
        ("Confirmar sign-off de QA para el lanzamiento del viernes", "Carlos Ruiz"),
    ];

    public static string BuildTranscriptText() =>
        string.Join(
            "\n",
            "Ana García: Empecemos revisando el backlog del Q2.",
            "Carlos Ruiz: El lanzamiento queda para el viernes si QA aprueba.",
            "Elena Martín: Necesito el brief de marketing antes del miércoles.");
}
