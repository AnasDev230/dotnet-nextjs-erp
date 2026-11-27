using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using Server.Core.Common;
using Server.Features.Inventory.Models;
using Server.Infrastructure.Persistence;

namespace Server.Features.Inventory.Repositories;

public class StockMovementRepository : IStockMovementRepository
{
    /// <summary>
    /// Upper bound for a single Kardex request so a product with a long
    /// history cannot exhaust memory.
    /// </summary>
    private const int MaxKardexRows = 5000;

    /// <summary>
    /// Reservation movements never touch QuantityOnHand (they only change
    /// QuantityReserved), so they must stay out of the running balance.
    /// </summary>
    private static readonly string[] BalanceExcludedTypes =
    {
        "SalesReservation",
        "SalesRelease",
    };

    private static readonly Expression<Func<StockMovement, StockMovementListItemResponse>> Projection =
        m => new StockMovementListItemResponse
        {
            Id = m.Id,
            MovementDate = m.MovementDate,
            MovementType = m.MovementType,
            ReferenceType = m.ReferenceType,
            ReferenceId = m.ReferenceId,
            ProductId = m.ProductId,
            ProductName = m.Product!.Name,
            ProductSku = m.Product.Sku,
            WarehouseId = m.WarehouseId,
            WarehouseName = m.Warehouse!.Name,
            Quantity = m.Quantity,
            UnitCost = m.UnitCost,
            TotalCost = m.TotalCost,
            Notes = m.Notes,
        };

    private readonly AppDbContext _context;

    public StockMovementRepository(AppDbContext context)
    {
        _context = context;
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
    {
        var query = BuildQuery(productId, warehouseId, movementType, referenceType, from, to);

        var totalCount = await query.CountAsync();

        var items = await query
            .OrderByDescending(m => m.MovementDate)
            .ThenByDescending(m => m.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(Projection)
            .ToListAsync();

        return new PagedResult<StockMovementListItemResponse>
        {
            Items = items,
            Page = page,
            PageSize = pageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<KardexResponse> GetKardexAsync(
        Guid productId,
        Guid? warehouseId,
        DateTime from,
        DateTime to)
    {
        var query = _context.StockMovements
            .AsNoTracking()
            .Where(m => m.ProductId == productId)
            .Where(m => !BalanceExcludedTypes.Contains(m.MovementType));

        if (warehouseId.HasValue)
            query = query.Where(m => m.WarehouseId == warehouseId.Value);

        // Everything strictly before the period, in one aggregate query.
        var openingBalance = await query
            .Where(m => m.MovementDate < from)
            .SumAsync(m => (decimal?)m.Quantity) ?? 0m;

        var items = await query
            .Where(m => m.MovementDate >= from && m.MovementDate <= to)
            .OrderBy(m => m.MovementDate)
            .ThenBy(m => m.CreatedAt)
            .ThenBy(m => m.Id)
            .Take(MaxKardexRows)
            .Select(Projection)
            .ToListAsync();

        var balance = openingBalance;
        foreach (var item in items)
        {
            balance += item.Quantity;
            item.RunningBalance = balance;
        }

        return new KardexResponse
        {
            OpeningBalance = openingBalance,
            ClosingBalance = balance,
            Items = items,
        };
    }

    public async Task<List<string>> GetMovementTypesAsync()
        => await _context.StockMovements
            .AsNoTracking()
            .Select(m => m.MovementType)
            .Distinct()
            .OrderBy(t => t)
            .ToListAsync();

    public async Task<List<string>> GetReferenceTypesAsync()
        => await _context.StockMovements
            .AsNoTracking()
            .Select(m => m.ReferenceType)
            .Distinct()
            .OrderBy(t => t)
            .ToListAsync();

    private IQueryable<StockMovement> BuildQuery(
        Guid? productId,
        Guid? warehouseId,
        string? movementType,
        string? referenceType,
        DateTime? from,
        DateTime? to)
    {
        var query = _context.StockMovements
            .AsNoTracking()
            .AsQueryable();

        if (productId.HasValue)
            query = query.Where(m => m.ProductId == productId.Value);

        if (warehouseId.HasValue)
            query = query.Where(m => m.WarehouseId == warehouseId.Value);

        if (!string.IsNullOrWhiteSpace(movementType))
            query = query.Where(m => m.MovementType == movementType);

        if (!string.IsNullOrWhiteSpace(referenceType))
            query = query.Where(m => m.ReferenceType == referenceType);

        if (from.HasValue)
            query = query.Where(m => m.MovementDate >= from.Value);

        if (to.HasValue)
            query = query.Where(m => m.MovementDate <= to.Value);

        return query;
    }
}
