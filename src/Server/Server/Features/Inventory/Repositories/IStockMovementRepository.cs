using Server.Core.Common;
using Server.Features.Inventory.Models;

namespace Server.Features.Inventory.Repositories;

public interface IStockMovementRepository
{
    Task<PagedResult<StockMovementListItemResponse>> GetAllAsync(
        int page,
        int pageSize,
        Guid? productId,
        Guid? warehouseId,
        string? movementType,
        string? referenceType,
        DateTime? from,
        DateTime? to);

    Task<KardexResponse> GetKardexAsync(
        Guid productId,
        Guid? warehouseId,
        DateTime from,
        DateTime to);

    Task<List<string>> GetMovementTypesAsync();

    Task<List<string>> GetReferenceTypesAsync();
}
