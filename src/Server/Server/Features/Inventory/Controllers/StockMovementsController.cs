using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Server.Core.Common;
using Server.Core.Constants;
using Server.Features.Inventory.Models;
using Server.Features.Inventory.Services;

namespace Server.Features.Inventory.Controllers;

[ApiController]
[Route("api/stock-movements")]
[Authorize(Roles = $"{Roles.SuperAdmin},{Roles.WarehouseKeeper},{Roles.SalesManager},{Roles.PurchasingManager}")]
public class StockMovementsController : ControllerBase
{
    private const int MaxPageSize = 100;

    private readonly IStockMovementService _service;

    public StockMovementsController(IStockMovementService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] Guid? productId = null,
        [FromQuery] Guid? warehouseId = null,
        [FromQuery] string? movementType = null,
        [FromQuery] string? referenceType = null,
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null)
    {
        page = page < 1 ? 1 : page;
        pageSize = pageSize is < 1 or > MaxPageSize ? 20 : pageSize;

        var result = await _service.GetAllAsync(
            page, pageSize, productId, warehouseId, movementType, referenceType, from, to);

        return Ok(ApiResponse<PagedResult<StockMovementListItemResponse>>.SuccessResult(result));
    }

    [HttpGet("kardex")]
    public async Task<IActionResult> GetKardex(
        [FromQuery] Guid productId,
        [FromQuery] Guid? warehouseId = null,
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null)
    {
        var result = await _service.GetKardexAsync(productId, warehouseId, from, to);
        return Ok(ApiResponse<KardexResponse>.SuccessResult(result));
    }

    [HttpGet("filters/types")]
    public async Task<IActionResult> GetTypes()
    {
        var result = await _service.GetMovementTypesAsync();
        return Ok(ApiResponse<List<string>>.SuccessResult(result));
    }

    [HttpGet("filters/references")]
    public async Task<IActionResult> GetReferences()
    {
        var result = await _service.GetReferenceTypesAsync();
        return Ok(ApiResponse<List<string>>.SuccessResult(result));
    }
}
