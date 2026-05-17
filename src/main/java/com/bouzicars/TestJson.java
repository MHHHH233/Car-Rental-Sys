import com.bouzicars.entity.Voiture;
import com.bouzicars.util.JsonUtil;
public class TestJson {
    public static void main(String[] args) throws Exception {
        String json = "{\"fuelType\":\"diesel\"}";
        Voiture v = JsonUtil.fromJson(json, Voiture.class);
        System.out.println("fuelType is: " + v.getFuelType());
    }
}
