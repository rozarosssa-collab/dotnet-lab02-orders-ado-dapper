using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Orders.Domain.Exceptions;

namespace Orders.Api.ExceptionHandling;

/// <summary>
/// Єдине місце, де винятки домену стають HTTP-відповідями (ProblemDetails, RFC 9457).
/// Контролери не містять try/catch. Невідомі винятки не обробляються тут — їх відповідним
/// 500 без технічних подробиць віддасть стандартний обробник.
/// </summary>
public sealed class DomainExceptionHandler : IExceptionHandler
{
    private readonly IProblemDetailsService _problemDetails;
    private readonly ILogger<DomainExceptionHandler> _logger;

    public DomainExceptionHandler(IProblemDetailsService problemDetails,
        ILogger<DomainExceptionHandler> logger)
    {
        _problemDetails = problemDetails;
        _logger = logger;
    }

    public async ValueTask<bool> TryHandleAsync(HttpContext http, Exception exception, CancellationToken ct)
    {
        if (exception is not DomainException domain)
            return false;

        var (status, title) = domain switch
        {
            NotFoundException         => (StatusCodes.Status404NotFound, "Resource not found"),
            BusinessConflictException => (StatusCodes.Status409Conflict, "Business rule conflict"),   // у т. ч. THROW 50003
            ValidationException       => (StatusCodes.Status400BadRequest, "Validation failed"),
            _                         => (StatusCodes.Status400BadRequest, "Domain error")
        };

        _logger.LogInformation("{ExceptionType} -> HTTP {Status}: {Message}",
            domain.GetType().Name, status, domain.Message);

        http.Response.StatusCode = status;
        return await _problemDetails.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = http,
            Exception = exception,
            ProblemDetails = new ProblemDetails
            {
                Status = status,
                Title = title,
                Detail = domain.Message
            }
        });
    }
}
