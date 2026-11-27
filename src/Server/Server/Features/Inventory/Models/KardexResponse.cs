namespace Server.Features.Inventory.Models;

public class KardexResponse
{
    public decimal OpeningBalance { get; set; }
    public decimal ClosingBalance { get; set; }
    public List<StockMovementListItemResponse> Items { get; set; } = new();
}
