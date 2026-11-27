using Server.Core.Common;
using Server.Features.Inventory.Models;
using Server.Features.Inventory.Repositories;

namespace Server.Features.Inventory.Services;

public class StockMovementService : IStockMovementService
{
    private readonly IStockMovementRepository _repository;

    public StockMovementService(IStockMovementRepository repository)
    {
        _repository = repository;
    }

    public async Task<PagedResult<StockMovementListItemResponse>> GetAllAsync(
        int page,
        int pageSize,
        Guid? productId,
        Guid? warehouseId,
        string? movementType,
        string? referenceType,
        DateTime? from,
        DateTime? to)
        => await _repository.GetAllAsync(
            page, pageSize, productId, warehouseId, movementType, referenceType, from, to);

    public async Task<KardexResponse> GetKardexAsync(
        Guid productId,
        Guid? warehouseId,
        DateTime? from,
        DateTime? to)
    {
        var start = from ?? DateTime.UtcNow.AddMonths(-12);
        var end = to ?? DateTime.UtcNow;

        return await _repository.GetKardexAsync(productId, warehouseId, start, end);
    }

    public async Task<List<string>> GetMovementTypesAsync()
        => await _repository.GetMovementTypesAsync();

    public async Task<List<string>> GetReferenceTypesAsync()
        => await _repository.GetReferenceTypesAsync();
}
